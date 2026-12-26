import { createHash, randomBytes, randomUUID, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { getDb } from '@/db/client';
import { adminAuditLogsTable, adminLoginLockoutsTable, adminSessionsTable, adminUsersTable } from '@/db/schema';
import { env } from '@/services/env';
import {
  assertCsrfToken,
  assertTrustedMutationRequest,
  getClientIdentifier
} from '@/services/requestSecurity';
import { ADMIN_LOGIN_LOCK_THRESHOLD, ADMIN_LOGIN_LOCK_WINDOW_MS } from '@/services/securityConstants';

import type { AdminSessionUser } from './adminTypes';
import { hasAdminPermission, normalizeAdminRole, permissionsForRole } from './adminPermissions';
import { nowIso } from './storeShared';
import type { AdminPermission, AdminRole } from './types';

const scrypt = promisify(nodeScrypt);

const ADMIN_SESSION_COOKIE = 'cms_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const DEFAULT_ADMIN_EMAIL = 'admin@example.local';
const DEFAULT_ADMIN_NAME = 'Administrator';

type AdminUserRow = typeof adminUsersTable.$inferSelect;

type AdminSession = {
  user: AdminSessionUser;
  expiresAt: string;
};

type AdminLoginResult = {
  user: AdminSessionUser;
  sessionToken: string;
  expiresAt: string;
};

type LoginLockState = {
  locked: boolean;
  retryAfter: number;
};

type LoginLockEntry = {
  failedCount: number;
  lockoutUntil: number | null;
};

type AdminAuditEvent = {
  action: string;
  entityType: string;
  entityId?: string | null;
  userId?: string | null;
  metadata?: Record<string, unknown>;
};

export type AdminAuditLogEntry = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  userId: string | null;
  ip: string;
  userAgent: string;
  createdAt: string;
  metadata: Record<string, unknown>;
};

declare global {
  var __cmsAdminLoginLockouts: Map<string, LoginLockEntry> | undefined;
  var __cmsAdminFallbackSessions: Map<string, AdminSession> | undefined;
}

function normalize(value: string | null | undefined) {
  return (value ?? '').trim();
}

function extractErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const record = error as { code?: unknown; cause?: unknown };
  if (typeof record.code === 'string') return record.code;
  if (record.cause) return extractErrorCode(record.cause);
  return undefined;
}

function isMissingAdminSchemaError(error: unknown) {
  const code = extractErrorCode(error);
  return code === '42P01' || code === '42703';
}

function getLoginLockStore() {
  if (!globalThis.__cmsAdminLoginLockouts) {
    globalThis.__cmsAdminLoginLockouts = new Map<string, LoginLockEntry>();
  }

  return globalThis.__cmsAdminLoginLockouts;
}

function getFallbackSessionStore() {
  if (!globalThis.__cmsAdminFallbackSessions) {
    globalThis.__cmsAdminFallbackSessions = new Map<string, AdminSession>();
  }

  return globalThis.__cmsAdminFallbackSessions;
}

function normalizeLoginIdentifier(email: string) {
  const normalized = normalize(email).toLowerCase();
  return normalized.length > 0 ? normalized : 'unknown';
}

function mapAdminUser(row: AdminUserRow): AdminSessionUser {
  const role = normalizeAdminRole(row.role);
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    role,
    permissions: permissionsForRole(role)
  };
}

function getFallbackAdminUser(): AdminSessionUser | null {
  const password = normalize(env.adminPassword || env.adminToken);
  if (!password) {
    return null;
  }

  return {
    id: 'env-admin-fallback',
    email: normalize(env.adminEmail || DEFAULT_ADMIN_EMAIL).toLowerCase(),
    displayName: normalize(env.adminName || DEFAULT_ADMIN_NAME),
    role: 'super_admin',
    permissions: permissionsForRole('super_admin')
  };
}

function getFallbackAdminPassword() {
  return normalize(env.adminPassword || env.adminToken);
}

function hashValue(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function hashSessionToken(token: string) {
  return hashValue(token);
}

function getPepperKey(): Buffer | null {
  const value = env.passwordPepper;
  if (!value) return null;
  return createHash('sha256').update(value).digest();
}

function getLegacyPepperKey(): Buffer | null {
  const value = env.passwordPepper;
  if (!/^[a-f0-9]+$/i.test(value) || value.length % 2 !== 0) return null;
  const buf = Buffer.from(value, 'hex');
  return buf.length > 0 ? buf : null;
}

function applyPepper(derived: Buffer, pepper: Buffer): Buffer {
  return Buffer.from(derived.map((b, i) => b ^ pepper[i % pepper.length]));
}

export async function hashAdminPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  const pepper = getPepperKey();
  const final = pepper ? applyPepper(derived, pepper) : derived;
  return `v2:${salt}:${final.toString('hex')}`;
}

export async function verifyPassword(password: string, passwordHash: string) {
  if (passwordHash.startsWith('v2:')) {
    const [, salt, storedHash] = passwordHash.split(':');
    if (!salt || !storedHash) return false;

    const derived = (await scrypt(password, salt, 64)) as Buffer;
    const pepper = getPepperKey();
    const final = pepper ? applyPepper(derived, pepper) : derived;
    const expected = Buffer.from(storedHash, 'hex');
    if (final.length !== expected.length) return false;
    return timingSafeEqual(final, expected);
  }

  const [salt, storedHash] = passwordHash.split(':');
  if (!salt || !storedHash) return false;

  const derived = (await scrypt(password, salt, 64)) as Buffer;
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  if (timingSafeEqual(derived, expected)) return true;

  const pepperCandidates = [getPepperKey(), getLegacyPepperKey()].filter(
    (candidate): candidate is Buffer => Boolean(candidate)
  );
  for (const pepper of pepperCandidates) {
    const final = applyPepper(derived, pepper);
    if (final.length === expected.length && timingSafeEqual(final, expected)) return true;
  }

  return false;
}

function getSessionCookieOptions(expiresAt?: string) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt ? new Date(expiresAt) : new Date(0)
  };
}

function readSessionTokenFromRequest(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const cookies = cookieHeader.split(';').map((part) => part.trim());
  const match = cookies.find((item) => item.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  return normalize(match?.split('=').slice(1).join('='));
}

async function findAdminUserByEmail(email: string) {
  const rows = await getDb()
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.email, email.toLowerCase()))
    .limit(1);

  return rows[0] ?? null;
}

async function findAdminUserById(id: string) {
  const rows = await getDb().select().from(adminUsersTable).where(eq(adminUsersTable.id, id)).limit(1);
  return rows[0] ?? null;
}

async function getFirstAdminUser() {
  const rows = await getDb().select().from(adminUsersTable).limit(1);
  return rows[0] ?? null;
}

async function ensureAdminBootstrap() {
  if (!env.databaseUrl) {
    return null;
  }

  const existing = await getFirstAdminUser();
  if (existing) {
    return existing;
  }

  const password = normalize(env.adminPassword || env.adminToken);
  if (!password) {
    return null;
  }

  const now = nowIso();
  const user = {
    id: randomUUID(),
    email: normalize(env.adminEmail || DEFAULT_ADMIN_EMAIL).toLowerCase(),
    displayName: normalize(env.adminName || DEFAULT_ADMIN_NAME),
    passwordHash: await hashAdminPassword(password),
    role: 'super_admin',
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null
  };

  await getDb().insert(adminUsersTable).values(user);
  return user;
}

async function createSession(userId: string) {
  const rawToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  await getDb().insert(adminSessionsTable).values({
    id: randomUUID(),
    userId,
    sessionToken: hashSessionToken(rawToken),
    expiresAt,
    createdAt: nowIso()
  });

  return { rawToken, expiresAt };
}

const FALLBACK_SESSION_CAP = 500;

function createFallbackSession(user: AdminSessionUser) {
  const store = getFallbackSessionStore();
  // Warn on first use — this store is volatile and not shared across instances
  if (store.size === 0) {
    console.error('[auth] WARN: DB unavailable — using volatile in-memory session store. Sessions will not persist across restarts.');
  }
  if (store.size >= FALLBACK_SESSION_CAP) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }
  const rawToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  store.set(rawToken, { user, expiresAt });
  return { rawToken, expiresAt };
}

function getFallbackSession(rawToken: string): AdminSession | null {
  const token = normalize(rawToken);
  if (!token) return null;

  const session = getFallbackSessionStore().get(token);
  if (!session) return null;

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    getFallbackSessionStore().delete(token);
    return null;
  }

  return session;
}

async function deleteSessionByRawToken(rawToken: string) {
  const token = normalize(rawToken);
  if (!token) return;

  getFallbackSessionStore().delete(token);
  if (!env.databaseUrl) return;

  try {
    await getDb()
      .delete(adminSessionsTable)
      .where(eq(adminSessionsTable.sessionToken, hashSessionToken(token)));
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }
  }
}

async function getLoginLockStateFromDb(identifier: string): Promise<LoginLockState> {
  const now = Date.now();
  const rows = await getDb()
    .select()
    .from(adminLoginLockoutsTable)
    .where(eq(adminLoginLockoutsTable.identifier, identifier))
    .limit(1);

  const lockout = rows[0];
  if (!lockout) {
    return { locked: false, retryAfter: 0 };
  }

  const lockoutUntil = lockout.lockoutUntil ? new Date(lockout.lockoutUntil).getTime() : 0;
  if (lockoutUntil > now) {
    return {
      locked: true,
      retryAfter: Math.max(1, Math.ceil((lockoutUntil - now) / 1000))
    };
  }

  if (lockout.failedCount !== 0 || lockout.lockoutUntil) {
    await getDb()
      .update(adminLoginLockoutsTable)
      .set({ failedCount: 0, lockoutUntil: null, updatedAt: nowIso() })
      .where(eq(adminLoginLockoutsTable.identifier, identifier));
  }

  return { locked: false, retryAfter: 0 };
}

async function registerFailedLoginFromDb(identifier: string): Promise<LoginLockState> {
  const state = await getLoginLockStateFromDb(identifier);
  if (state.locked) {
    return state;
  }

  const rows = await getDb()
    .select()
    .from(adminLoginLockoutsTable)
    .where(eq(adminLoginLockoutsTable.identifier, identifier))
    .limit(1);

  const current = rows[0];
  const nextFailedCount = (current?.failedCount ?? 0) + 1;
  const lockoutUntilIso =
    nextFailedCount >= ADMIN_LOGIN_LOCK_THRESHOLD
      ? new Date(Date.now() + ADMIN_LOGIN_LOCK_WINDOW_MS).toISOString()
      : null;

  await getDb()
    .insert(adminLoginLockoutsTable)
    .values({
      identifier,
      failedCount: nextFailedCount,
      lockoutUntil: lockoutUntilIso,
      updatedAt: nowIso()
    })
    .onConflictDoUpdate({
      target: adminLoginLockoutsTable.identifier,
      set: {
        failedCount: nextFailedCount,
        lockoutUntil: lockoutUntilIso,
        updatedAt: nowIso()
      }
    });

  if (!lockoutUntilIso) {
    return { locked: false, retryAfter: 0 };
  }

  return {
    locked: true,
    retryAfter: Math.max(1, Math.ceil((new Date(lockoutUntilIso).getTime() - Date.now()) / 1000))
  };
}

function getLoginLockStateFromMemory(identifier: string): LoginLockState {
  const now = Date.now();
  const entry = getLoginLockStore().get(identifier);

  if (!entry) {
    return { locked: false, retryAfter: 0 };
  }

  if (!entry.lockoutUntil || entry.lockoutUntil <= now) {
    if (entry.failedCount > 0 || entry.lockoutUntil) {
      getLoginLockStore().set(identifier, { failedCount: 0, lockoutUntil: null });
    }
    return { locked: false, retryAfter: 0 };
  }

  return {
    locked: true,
    retryAfter: Math.max(1, Math.ceil((entry.lockoutUntil - now) / 1000))
  };
}

function registerFailedLoginFromMemory(identifier: string): LoginLockState {
  const current = getLoginLockStore().get(identifier) ?? { failedCount: 0, lockoutUntil: null };
  const state = getLoginLockStateFromMemory(identifier);
  if (state.locked) {
    return state;
  }

  const nextFailedCount = current.failedCount + 1;
  const lockoutUntil =
    nextFailedCount >= ADMIN_LOGIN_LOCK_THRESHOLD ? Date.now() + ADMIN_LOGIN_LOCK_WINDOW_MS : null;

  getLoginLockStore().set(identifier, {
    failedCount: nextFailedCount,
    lockoutUntil
  });

  if (!lockoutUntil) {
    return { locked: false, retryAfter: 0 };
  }

  return {
    locked: true,
    retryAfter: Math.max(1, Math.ceil((lockoutUntil - Date.now()) / 1000))
  };
}

export function isValidAdminToken(token: string | null) {
  const input = normalize(token);
  const expected = normalize(env.adminToken);
  if (input.length === 0 || expected.length === 0) return false;
  const inputHash = createHash('sha256').update(input).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export async function getLoginLockoutState(email: string): Promise<LoginLockState> {
  const identifier = normalizeLoginIdentifier(email);

  if (env.databaseUrl) {
    try {
      return await getLoginLockStateFromDb(identifier);
    } catch (error) {
      if (!isMissingAdminSchemaError(error)) {
        throw error;
      }
    }
  }

  return getLoginLockStateFromMemory(identifier);
}

export async function registerFailedLoginAttempt(email: string): Promise<LoginLockState> {
  const identifier = normalizeLoginIdentifier(email);

  if (env.databaseUrl) {
    try {
      return await registerFailedLoginFromDb(identifier);
    } catch (error) {
      if (!isMissingAdminSchemaError(error)) {
        throw error;
      }
    }
  }

  return registerFailedLoginFromMemory(identifier);
}

export async function clearLoginLockout(email: string): Promise<void> {
  const identifier = normalizeLoginIdentifier(email);

  if (env.databaseUrl) {
    try {
      await getDb().delete(adminLoginLockoutsTable).where(eq(adminLoginLockoutsTable.identifier, identifier));
      return;
    } catch (error) {
      if (!isMissingAdminSchemaError(error)) {
        throw error;
      }
    }
  }

  getLoginLockStore().delete(identifier);
}

export async function logAdminAuditEvent(request: Request, event: AdminAuditEvent) {
  if (!env.databaseUrl) {
    return;
  }

  const metadata = event.metadata && typeof event.metadata === 'object' ? event.metadata : {};

  try {
    await getDb().insert(adminAuditLogsTable).values({
      id: randomUUID(),
      userId: event.userId ?? null,
      action: event.action,
      entityType: event.entityType,
      entityId: event.entityId ?? null,
      metadata,
      ip: getClientIdentifier(request),
      userAgent: normalize(request.headers.get('user-agent')) || 'unknown',
      createdAt: nowIso()
    });
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }
  }
}

async function pruneExpiredSessions() {
  if (!env.databaseUrl) return;
  try {
    const now = new Date().toISOString();
    await getDb().delete(adminSessionsTable).where(sql`${adminSessionsTable.expiresAt} < ${now}`);
  } catch {
    // ignore cleanup errors
  }
}

export async function getAdminSession(request: Request): Promise<AdminSession | null> {
  // Legacy token auth: only active in non-production AND when explicitly enabled via CMS_ENABLE_DEV_AUTH=true.
  // This prevents the bypass from silently activating on staging environments where NODE_ENV !== 'production'.
  const devAuthEnabled =
    process.env.NODE_ENV !== 'production' && env.enableDevAuth;
  const headerToken = devAuthEnabled ? request.headers.get('x-admin-token') : null;
  if (isValidAdminToken(headerToken)) {
    let bootstrapped: AdminUserRow | null = null;
    if (env.databaseUrl) {
      try {
        bootstrapped = await ensureAdminBootstrap();
      } catch (error) {
        if (!isMissingAdminSchemaError(error)) {
          throw error;
        }
      }
    }
    if (bootstrapped) {
      return { user: mapAdminUser(bootstrapped), expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString() };
    }

    return {
      user: {
        id: 'legacy-token-admin',
        email: normalize(env.adminEmail || DEFAULT_ADMIN_EMAIL).toLowerCase(),
        displayName: normalize(env.adminName || DEFAULT_ADMIN_NAME),
        role: 'super_admin',
        permissions: permissionsForRole('super_admin')
      },
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString()
    };
  }

  if (!env.databaseUrl) {
    return null;
  }

  if (Math.random() < 0.01) {
    void pruneExpiredSessions();
  }

  const rawToken = readSessionTokenFromRequest(request);
  if (!rawToken) {
    return null;
  }

  try {
    await ensureAdminBootstrap();

    const rows = await getDb()
      .select()
      .from(adminSessionsTable)
      .where(
        and(
          eq(adminSessionsTable.sessionToken, hashSessionToken(rawToken)),
          gt(adminSessionsTable.expiresAt, nowIso())
        )
      )
      .limit(1);

    const session = rows[0];
    if (!session) {
      return null;
    }

    const user = await findAdminUserById(session.userId);
    if (!user) {
      await getDb().delete(adminSessionsTable).where(eq(adminSessionsTable.id, session.id));
      return null;
    }

    return {
      user: mapAdminUser(user),
      expiresAt: session.expiresAt
    };
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }

    return getFallbackSession(rawToken);
  }
}

export async function assertAdminRequest(request: Request): Promise<AdminSession | NextResponse> {
  const originFailure = assertTrustedMutationRequest(request);
  if (originFailure) {
    return originFailure;
  }

  const csrfFailure = assertCsrfToken(request);
  if (csrfFailure) {
    return csrfFailure;
  }

  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return session;
}

export async function assertAdminPermission(
  request: Request,
  permission: AdminPermission
): Promise<{ session: AdminSession } | { error: NextResponse }> {
  const auth = await assertAdminRequest(request);
  if (auth instanceof NextResponse) {
    return { error: auth };
  }

  const session = auth;

  if (!hasAdminPermission(session.user.role, permission)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }

  return { session };
}

export async function loginAdminUser(email: string, password: string): Promise<AdminLoginResult | null> {
  if (!env.databaseUrl) {
    return null;
  }

  const normalizedEmail = normalize(email).toLowerCase();
  const normalizedPassword = normalize(password);
  if (!normalizedEmail || !normalizedPassword) {
    return null;
  }

  try {
    await ensureAdminBootstrap();

    const user = await findAdminUserByEmail(normalizedEmail);
    if (!user) {
      return null;
    }

    const valid = await verifyPassword(normalizedPassword, user.passwordHash);
    if (!valid) {
      return null;
    }

    const session = await createSession(user.id);
    const loginAt = nowIso();
    await getDb()
      .update(adminUsersTable)
      .set({ lastLoginAt: loginAt, updatedAt: loginAt })
      .where(eq(adminUsersTable.id, user.id));

    return {
      user: mapAdminUser({ ...user, lastLoginAt: loginAt, updatedAt: loginAt }),
      sessionToken: session.rawToken,
      expiresAt: session.expiresAt
    };
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }

    if (process.env.NODE_ENV === 'production') {
      return null;
    }

    const fallbackUser = getFallbackAdminUser();
    const fallbackPassword = getFallbackAdminPassword();
    if (!fallbackUser || !fallbackPassword) {
      return null;
    }

    const emailMatch = normalizedEmail === fallbackUser.email;
    const passwordInputHash = createHash('sha256').update(normalizedPassword).digest();
    const passwordExpectedHash = createHash('sha256').update(fallbackPassword).digest();
    const passwordMatch = timingSafeEqual(passwordInputHash, passwordExpectedHash);
    if (!emailMatch || !passwordMatch) {
      return null;
    }

    const session = createFallbackSession(fallbackUser);
    return {
      user: fallbackUser,
      sessionToken: session.rawToken,
      expiresAt: session.expiresAt
    };
  }
}

export async function logoutAdminUser(request: Request) {
  const rawToken = readSessionTokenFromRequest(request);
  if (rawToken) {
    await deleteSessionByRawToken(rawToken);
  }
}

export async function logoutAllSessions(userId: string) {
  // Clear all fallback in-memory sessions for this user
  const store = getFallbackSessionStore();
  for (const [token, session] of store.entries()) {
    if (session.user.id === userId) store.delete(token);
  }

  if (!env.databaseUrl) return;

  try {
    await getDb().delete(adminSessionsTable).where(eq(adminSessionsTable.userId, userId));
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }
  }
}

export async function getAdminAuditLogs(limit = 50): Promise<AdminAuditLogEntry[]> {
  if (!env.databaseUrl) {
    return [];
  }

  try {
    const rows = await getDb()
      .select()
      .from(adminAuditLogsTable)
      .orderBy(desc(adminAuditLogsTable.createdAt))
      .limit(Math.min(Math.max(limit, 1), 200));

    return rows.map((row) => ({
      id: row.id,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId ?? null,
      userId: row.userId ?? null,
      ip: row.ip,
      userAgent: row.userAgent,
      createdAt: row.createdAt,
      metadata: row.metadata
    }));
  } catch (error) {
    if (!isMissingAdminSchemaError(error)) {
      throw error;
    }
    return [];
  }
}

export function roleLabel(role: AdminRole) {
  return role.replace(/_/g, ' ');
}

export function applyAdminSessionCookie(response: NextResponse, sessionToken: string, expiresAt: string) {
  response.cookies.set(ADMIN_SESSION_COOKIE, sessionToken, getSessionCookieOptions(expiresAt));
  return response;
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_SESSION_COOKIE, '', getSessionCookieOptions());
  return response;
}
