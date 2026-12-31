import { createHash, randomBytes } from 'node:crypto';

import { and, eq, gt, lt } from 'drizzle-orm';
import type { NextResponse } from 'next/server';

import { getDb } from '@/db/client';
import { invitationCustomersTable as customers, invitationSessionsTable as sessions } from '@/db/schema';
import { hashAdminPassword as hashPassword, verifyPassword } from '@/features/cms/adminAuth';
import { forgetAlerts } from '@/features/cms/notifications';
import { nowIso } from '@/features/cms/storeShared';
import { readCookieValue } from '@/services/requestSecurity';

import { forgetLead } from '@/features/privacy/store';

import { deleteInvitationsOf, ensureInvitationTables, invitationsAvailable, toCustomer } from './store';
import type { InvitationCustomer } from './types';
import type { RegisterInput } from './validators';

/** Accounts of customers. They have their own table and cookie, so a customer can never become an admin. */
const cookieName = 'vanaila_customer';
const sessionDays = 30;

const newToken = () => randomBytes(32).toString('base64url');
// Only a hash is stored: a copy of the database does not let anyone in.
const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');
const inHours = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
const inDays = (days: number) => inHours(days * 24);

/** Returns null when the email already has an account. */
export async function registerCustomer(input: RegisterInput): Promise<InvitationCustomer | null> {
  await ensureInvitationTables();
  const { password, ...rest } = input;
  const [row] = await getDb()
    .insert(customers)
    .values({ id: crypto.randomUUID(), ...rest, passwordHash: await hashPassword(password), createdAt: nowIso() })
    .onConflictDoNothing({ target: customers.email })
    .returning();
  return row ? toCustomer(row) : null;
}

let decoy: Promise<string> | null = null;

export async function loginCustomer(email: string, password: string): Promise<InvitationCustomer | null> {
  await ensureInvitationTables();
  const [row] = await getDb().select().from(customers).where(eq(customers.email, email.trim().toLowerCase())).limit(1);
  // An unknown email takes as long as a wrong password, so the time says nothing about who has an account.
  const right = await verifyPassword(password, row?.passwordHash ?? (await (decoy ??= hashPassword(newToken()))));
  return row && right && !row.blocked ? toCustomer(row) : null;
}

export async function startSession(response: NextResponse, customerId: string) {
  const token = newToken();
  const expiresAt = inDays(sessionDays);
  await getDb().delete(sessions).where(lt(sessions.expiresAt, nowIso()));
  await getDb().insert(sessions).values({ tokenHash: hashOf(token), customerId, expiresAt });
  response.cookies.set(cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(expiresAt)
  });
  return response;
}

export async function endSession(request: Request, response: NextResponse) {
  const token = readCookieValue(request, cookieName);
  if (token) await getDb().delete(sessions).where(eq(sessions.tokenHash, hashOf(token)));
  response.cookies.set(cookieName, '', { path: '/', expires: new Date(0) });
  return response;
}

export async function currentCustomer(request: Request): Promise<InvitationCustomer | null> {
  const token = readCookieValue(request, cookieName);
  if (!token || !invitationsAvailable()) return null;
  await ensureInvitationTables();
  const [row] = await getDb()
    .select({ customer: customers })
    .from(sessions)
    .innerJoin(customers, eq(customers.id, sessions.customerId))
    .where(and(eq(sessions.tokenHash, hashOf(token)), gt(sessions.expiresAt, nowIso()), eq(customers.blocked, false)))
    .limit(1);
  return row ? toCustomer(row.customer) : null;
}

/** Who can get a link by email: an account that is not closed. */
export async function findCustomerForReset(email: string): Promise<InvitationCustomer | null> {
  await ensureInvitationTables();
  const [row] = await getDb().select().from(customers).where(and(eq(customers.email, email), eq(customers.blocked, false))).limit(1);
  return row ? toCustomer(row) : null;
}

/** For a customer who forgot the password. The link by email works for an hour, the one the admin sends for a day. */
export async function makeResetToken(customerId: string, hours = 24): Promise<string | null> {
  const token = newToken();
  const rows = await getDb()
    .update(customers)
    .set({ resetHash: hashOf(token), resetUntil: inHours(hours) })
    .where(eq(customers.id, customerId))
    .returning({ id: customers.id });
  return rows.length ? token : null;
}

/** Works once. Every device that was logged in has to log in again. */
export async function resetPassword(token: string, password: string): Promise<InvitationCustomer | null> {
  await ensureInvitationTables();
  const passwordHash = await hashPassword(password);
  const [row] = await getDb()
    .update(customers)
    .set({ passwordHash, resetHash: null, resetUntil: null })
    .where(and(eq(customers.resetHash, hashOf(token)), gt(customers.resetUntil, nowIso()), eq(customers.blocked, false)))
    .returning();
  if (!row) return null;
  await getDb().delete(sessions).where(eq(sessions.customerId, row.id));
  return toCustomer(row);
}

export async function isPasswordOf(customerId: string, password: string) {
  const [row] = await getDb().select({ hash: customers.passwordHash }).from(customers).where(eq(customers.id, customerId)).limit(1);
  return row ? verifyPassword(password, row.hash) : false;
}

export async function deleteCustomer(customerId: string) {
  await ensureInvitationTables();
  await deleteInvitationsOf(customerId);
  const rows = await getDb().delete(customers).where(eq(customers.id, customerId)).returning({ id: customers.id });
  await forgetAlerts('customer', customerId);
  await forgetLead('customer', customerId);
  return rows.length > 0;
}

export async function blockCustomer(customerId: string, blocked: boolean) {
  const [row] = await getDb().update(customers).set({ blocked }).where(eq(customers.id, customerId)).returning();
  if (row && blocked) await getDb().delete(sessions).where(eq(sessions.customerId, customerId));
  return row ? toCustomer(row) : null;
}
