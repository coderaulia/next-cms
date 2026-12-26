import { createHash } from 'node:crypto';

import { NextResponse } from 'next/server';
import { inArray, lt, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { requestRateLimitsTable } from '@/db/schema';
import { env } from '@/services/env';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '@/services/securityConstants';

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type LimitedJsonResult = { ok: true; value: unknown } | { ok: false; response: NextResponse };

declare global {
  var __cmsRateLimits: Map<string, RateLimitEntry> | undefined;
}

function getRateLimitStore() {
  if (!globalThis.__cmsRateLimits) {
    globalThis.__cmsRateLimits = new Map<string, RateLimitEntry>();
  }

  return globalThis.__cmsRateLimits;
}

function getAllowedOrigins(request: Request) {
  const origins = new Set<string>();

  try {
    origins.add(new URL(request.url).origin);
  } catch {
    // ignore invalid request URL
  }

  try {
    origins.add(new URL(env.siteUrl).origin);
  } catch {
    // ignore invalid configured site URL
  }

  return origins;
}

function extractOrigin(value: string | null) {
  if (!value) return '';

  try {
    return new URL(value).origin;
  } catch {
    return '';
  }
}

function parseCookies(cookieHeader: string | null) {
  if (!cookieHeader) return new Map<string, string>();

  const entries = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf('=');
      if (separator === -1) return [part, ''] as const;
      const key = part.slice(0, separator).trim();
      const value = part.slice(separator + 1).trim();
      return [key, value] as const;
    });

  return new Map(entries);
}

export function getClientIdentifier(request: Request) {
  const count = env.trustedProxyCount;
  if (count === 0) {
    // No trusted proxy — X-Forwarded-For is fully attacker-controlled; ignore it
    return 'direct-client';
  }
  const chain = (request.headers.get('x-forwarded-for') || '')
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean);
  // With N trusted proxies, each proxy appends the sender's IP. The real client IP sits at
  // chain[length - count]. Entries to the left may be attacker-injected and are discarded.
  return chain[chain.length - count] || 'unknown';
}

export function readCookieValue(request: Request, name: string) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const raw = (cookies.get(name) || '').trim();

  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function assertTrustedMutationRequest(request: Request) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase())) {
    return null;
  }

  const allowedOrigins = getAllowedOrigins(request);
  const origin = extractOrigin(request.headers.get('origin'));
  const referer = extractOrigin(request.headers.get('referer'));

  // OR: either header alone is sufficient — requiring both would break same-origin requests that omit one
  if ((origin && allowedOrigins.has(origin)) || (referer && allowedOrigins.has(referer))) {
    return null;
  }

  return NextResponse.json({ error: 'Cross-site request blocked.' }, { status: 403 });
}

export function assertCsrfToken(request: Request) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase())) {
    return null;
  }

  const cookieToken = readCookieValue(request, CSRF_COOKIE_NAME);
  const headerToken = request.headers.get(CSRF_HEADER_NAME)?.trim() || '';

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return NextResponse.json({ error: 'CSRF token validation failed.' }, { status: 403 });
  }

  return null;
}

type Counted = { count: number; resetAt: number };

/** One statement, so that requests sent at the same moment are all counted. */
async function countInDatabase(key: string, windowMs: number): Promise<Counted> {
  const now = new Date();
  const table = requestRateLimitsTable;
  const expired = sql`${table.resetAt} <= ${now.toISOString()}::timestamptz`;
  const [row] = await getDb()
    .insert(table)
    .values({ key, count: 1, resetAt: new Date(now.getTime() + windowMs).toISOString(), updatedAt: now.toISOString() })
    .onConflictDoUpdate({
      target: table.key,
      set: {
        count: sql`case when ${expired} then 1 else least(${table.count}, 1000000) + 1 end`,
        resetAt: sql`case when ${expired} then excluded.reset_at else ${table.resetAt} end`,
        updatedAt: now.toISOString()
      }
    })
    .returning({ count: table.count, resetAt: table.resetAt });
  return { count: row.count, resetAt: new Date(row.resetAt).getTime() };
}

function countInMemory(key: string, windowMs: number): Counted {
  const store = getRateLimitStore();
  const now = Date.now();
  const current = store.get(key);
  const next = current && current.resetAt > now ? { ...current, count: current.count + 1 } : { count: 1, resetAt: now + windowMs };
  store.set(key, next);
  return next;
}

async function pruneExpiredRateLimits() {
  if (!env.databaseUrl) return;
  try {
    const nowIso = new Date().toISOString();
    await getDb().delete(requestRateLimitsTable).where(lt(requestRateLimitsTable.resetAt, nowIso));
  } catch {
    // ignore cleanup errors
  }
}

/** Counts one attempt. Returns how many seconds to wait when there were too many, otherwise 0. */
export async function countAttempt(key: string, limit: number, windowMs: number): Promise<number> {
  let counted: Counted | null = null;
  if (env.databaseUrl) {
    if (Math.random() < 0.01) {
      void pruneExpiredRateLimits();
    }

    try {
      counted = await countInDatabase(key, windowMs);
    } catch {
      // fallback if database is temporarily unavailable
    }
  }
  counted ??= countInMemory(key, windowMs);
  return counted.count > limit ? Math.max(1, Math.ceil((counted.resetAt - Date.now()) / 1000)) : 0;
}

const loginKeys = (request: Request, scope: string, email: string) => {
  const account = createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  return [`${scope}:${account}:${getClientIdentifier(request)}`, `${scope}:${account}`];
};

/**
 * Counts a login before the password is checked, so that many at the same moment cannot slip through. The limit is for
 * one visitor on one account; ten times that for all visitors together, so that a stranger cannot easily lock the
 * owner out. Returns how many seconds to wait, or 0.
 */
export async function countLogin(request: Request, scope: string, email: string, limit: number, windowMs: number) {
  const [own, all] = loginKeys(request, scope, email);
  return (await countAttempt(own, limit, windowMs)) || (await countAttempt(all, limit * 10, windowMs));
}

/** After the right password. */
export async function forgetLogins(request: Request, scope: string, email: string) {
  const keys = loginKeys(request, scope, email);
  for (const key of keys) getRateLimitStore().delete(key);
  if (env.databaseUrl) await getDb().delete(requestRateLimitsTable).where(inArray(requestRateLimitsTable.key, keys));
}

export async function assertRateLimit(request: Request, scope: string, limit: number, windowMs: number) {
  const retryAfter = await countAttempt(`${scope}:${getClientIdentifier(request)}`, limit, windowMs);
  if (!retryAfter) return null;
  return NextResponse.json(
    { error: 'Too many requests. Please retry later.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter), 'Cache-Control': 'no-store' } }
  );
}

export async function readJsonWithLimit(request: Request, maxBytes: number): Promise<LimitedJsonResult> {
  const contentEncoding = request.headers.get('content-encoding')?.toLowerCase();
  if (contentEncoding && contentEncoding !== 'identity') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unsupported Content-Encoding.' }, { status: 415 })
    };
  }

  const contentLength = request.headers.get('content-length');
  if (contentLength) {
    const parsedLength = Number.parseInt(contentLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Request body too large.' }, { status: 413 })
      };
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: true, value: null };
  }

  const decoder = new TextDecoder();
  let receivedBytes = 0;
  let body = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    receivedBytes += value.byteLength;
    if (receivedBytes > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Request body too large.' }, { status: 413 })
      };
    }

    body += decoder.decode(value, { stream: true });
  }

  body += decoder.decode();

  try {
    return { ok: true, value: JSON.parse(body) };
  } catch {
    return { ok: true, value: null };
  }
}

/** The fields of a sent form, or null when it is larger than allowed. Counts what arrives, not what the sender claims. */
export async function readFormWithLimit(request: Request, maxBytes: number): Promise<FormData | null> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) return null;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let received = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value as Uint8Array<ArrayBuffer>);
  }
  const headers = { 'content-type': request.headers.get('content-type') ?? '' };
  return new Response(new Blob(chunks), { headers }).formData().catch(() => new FormData());
}

export function serializeJsonForScript(data: unknown) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
