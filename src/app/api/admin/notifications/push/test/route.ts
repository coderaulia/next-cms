import { NextResponse } from 'next/server';

import { pushTo } from '@/features/alerts/push';
import { assertAdminPermission } from '@/features/cms/adminAuth';
import { env } from '@/services/env';
import { assertRateLimit } from '@/services/requestSecurity';

/** A test alert to the devices of the one who asks, nobody else. */
export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'apps:view');
  if ('error' in auth) return auth.error;
  if (!env.databaseUrl) return NextResponse.json({ error: 'Alerts need a database.' }, { status: 503 });
  const limited = await assertRateLimit(request, 'push-test', 10, 600_000);
  if (limited) return limited;
  const sent = await pushTo([auth.session.user.id], { title: 'Test alert', body: 'Alerts work on this device.', tag: 'test', path: '/admin' });
  if (!sent) return NextResponse.json({ error: 'No device took the test. Turn alerts off and on again.' }, { status: 502 });
  return NextResponse.json({ sent });
}
