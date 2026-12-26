import { NextResponse } from 'next/server';

import { trackTimeOnPage } from '@/features/cms/analyticsStore';
import { isUuid } from '@/features/privacy/consent';
import { consentOf } from '@/features/privacy/request';
import { assertRateLimit, readJsonWithLimit } from '@/services/requestSecurity';

const within = (value: unknown, max: number) => (typeof value === 'number' && value >= 0 ? Math.min(Math.round(value), max) : null);

/** How long a page was in view and how far it was scrolled, sent when the visitor leaves it. */
export async function POST(request: Request) {
  const consent = consentOf(request);
  if (!consent?.statistics || !consent.visitorId) return new NextResponse(null, { status: 204 });
  const tooMany = await assertRateLimit(request, 'analytics-leave', 120, 60_000);
  if (tooMany) return tooMany;
  const read = await readJsonWithLimit(request, 1024);
  if (!read.ok) return read.response;
  const body = (read.value ?? {}) as Record<string, unknown>;
  const seconds = within(body.seconds, 3600);
  const scroll = within(body.scroll, 100);
  if (!isUuid(body.view) || seconds === null || scroll === null) return NextResponse.json({ error: 'Invalid.' }, { status: 400 });
  await trackTimeOnPage(consent.visitorId, body.view, seconds, scroll);
  return NextResponse.json({ ok: true }, { status: 202 });
}
