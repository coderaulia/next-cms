import { NextResponse } from 'next/server';

import { applyAdminSessionCookie, assertAdminRequest, clearAdminSessionCookie, logAdminAuditEvent, loginAdminUser, logoutAdminUser } from '@/features/cms/adminAuth';
import type { AdminLoginPayload } from '@/features/cms/adminTypes';
import { markTeamDevice } from '@/features/cms/teamDevice';
import { assertCsrfToken, assertRateLimit, assertTrustedMutationRequest, countLogin, forgetLogins, readJsonWithLimit } from '@/services/requestSecurity';
import { ADMIN_LOGIN_LOCK_THRESHOLD, ADMIN_LOGIN_LOCK_WINDOW_MS } from '@/services/securityConstants';

export async function GET(request: Request) {
  const auth = await assertAdminRequest(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth;

  return markTeamDevice(NextResponse.json({ ok: true, user: session.user }));
}

export async function POST(request: Request) {
  const originFailure = assertTrustedMutationRequest(request);
  if (originFailure) return originFailure;

  const csrfFailure = assertCsrfToken(request);
  if (csrfFailure) return csrfFailure;

  const rateLimitFailure = await assertRateLimit(request, 'admin-login', 8, 60_000);
  if (rateLimitFailure) return rateLimitFailure;

  const read = await readJsonWithLimit(request, 4 * 1024);
  if (!read.ok) return read.response;
  const body = read.value as Partial<AdminLoginPayload> | null;
  const email = typeof body?.email === 'string' ? body.email.slice(0, 254) : '';
  const password = typeof body?.password === 'string' ? body.password.slice(0, 1024) : '';

  const retryAfter = await countLogin(request, 'admin-login-email', email, ADMIN_LOGIN_LOCK_THRESHOLD, ADMIN_LOGIN_LOCK_WINDOW_MS);
  if (retryAfter) {
    return NextResponse.json(
      { error: `Too many failed login attempts. Try again in ${retryAfter} seconds.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter), 'Cache-Control': 'no-store' } }
    );
  }

  const session = await loginAdminUser(email, password);
  if (!session) {
    try {
      await logAdminAuditEvent(request, {
        action: 'admin.login.failed',
        entityType: 'auth',
        metadata: { email: email.trim().toLowerCase() || 'unknown' }
      });
    } catch {
      // swallow audit log failures
    }

    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  await forgetLogins(request, 'admin-login-email', email);

  try {
    await logAdminAuditEvent(request, {
      action: 'admin.login.success',
      entityType: 'auth',
      userId: session.user.id,
      metadata: { email: session.user.email }
    });
  } catch {
    // swallow audit log failures
  }

  const response = NextResponse.json({ ok: true, user: session.user });
  return markTeamDevice(applyAdminSessionCookie(response, session.sessionToken, session.expiresAt));
}

export async function DELETE(request: Request) {
  const originFailure = assertTrustedMutationRequest(request);
  if (originFailure) return originFailure;

  const csrfFailure = assertCsrfToken(request);
  if (csrfFailure) return csrfFailure;

  const auth = await assertAdminRequest(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth;

  await logoutAdminUser(request);

  try {
    await logAdminAuditEvent(request, {
      action: 'admin.logout',
      entityType: 'auth',
      userId: session.user.id
    });
  } catch {
    // swallow audit log failures
  }

  const response = NextResponse.json({ ok: true });
  return clearAdminSessionCookie(response);
}
