import { NextResponse } from 'next/server';

import { consentCookie, consentDays, visitorIn, writeConsent, type Consent } from '@/features/privacy/consent';
import { cleanUpDaily, recordConsent } from '@/features/privacy/store';
import { assertCsrfToken, assertRateLimit, assertTrustedMutationRequest, readCookieValue, readJsonWithLimit } from '@/services/requestSecurity';

/** Saves what a visitor allows. The server sets the cookie: browsers drop cookies set by a script after a week. */
export async function POST(request: Request) {
  const blocked = assertTrustedMutationRequest(request) ?? assertCsrfToken(request) ?? (await assertRateLimit(request, 'consent', 60, 60_000));
  if (blocked) return blocked;
  const read = await readJsonWithLimit(request, 1024);
  if (!read.ok) return read.response;
  const body = (read.value ?? {}) as Record<string, unknown>;
  if (typeof body.statistics !== 'boolean' || typeof body.marketing !== 'boolean') {
    return NextResponse.json({ error: 'Invalid choice.' }, { status: 400 });
  }

  const before = visitorIn(readCookieValue(request, consentCookie));
  const { statistics, marketing } = body;
  const consent: Consent = { statistics, marketing, visitorId: statistics || marketing ? (before ?? crypto.randomUUID()) : null };
  try {
    await recordConsent(consent, before, body.locale === 'id' ? 'id' : 'en');
  } catch (error) {
    console.error('[privacy] consent not recorded:', error instanceof Error ? error.message : 'unknown error');
    // Without proof there is no permission, and a withdrawal must really have deleted the data.
    if (before || consent.visitorId) return NextResponse.json({ error: 'Not saved.' }, { status: 503 });
  }
  cleanUpDaily();

  const response = NextResponse.json({ ok: true });
  response.cookies.set(consentCookie, writeConsent(consent), {
    sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: consentDays * 86_400
  });
  return response;
}
