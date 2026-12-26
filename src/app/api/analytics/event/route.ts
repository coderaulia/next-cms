import { NextResponse } from 'next/server';

import { readTracking } from '@/features/cms/analyticsRequest';
import { trackAnalyticsEvent } from '@/features/cms/analyticsStore';
import { assertRateLimit } from '@/services/requestSecurity';

export async function POST(request: Request) {
  const tracked = await readTracking(request);
  if (!tracked) return new NextResponse(null, { status: 204 });
  const tooMany = await assertRateLimit(request, 'analytics-event', 60, 60_000);
  if (tooMany) return tooMany;

  const { eventType } = tracked.body;
  if (eventType !== 'cta_click' && eventType !== 'contact_submit') {
    return NextResponse.json({ error: 'Invalid analytics event payload.' }, { status: 400 });
  }
  await trackAnalyticsEvent({ ...tracked.row, eventType, label: tracked.label });
  return NextResponse.json({ ok: true }, { status: 202 });
}
