import { NextResponse } from 'next/server';

import { publicPushKey, removeDevice, saveDevice } from '@/features/alerts/push';
import { validateSubscription, validEndpoint } from '@/features/alerts/subscription';
import { assertAdminPermission } from '@/features/cms/adminAuth';
import { env } from '@/services/env';
import { readJsonWithLimit } from '@/services/requestSecurity';

/** Only roles that get alerts: apps:view is admin and super_admin. */
async function asking(request: Request) {
  const auth = await assertAdminPermission(request, 'apps:view');
  if ('error' in auth) return auth;
  if (!env.databaseUrl) return { error: NextResponse.json({ error: 'Alerts need a database.' }, { status: 503 }) };
  return auth;
}

export async function GET(request: Request) {
  const auth = await asking(request);
  if ('error' in auth) return auth.error;
  return NextResponse.json({ publicKey: await publicPushKey() });
}

export async function POST(request: Request) {
  const auth = await asking(request);
  if ('error' in auth) return auth.error;
  const read = await readJsonWithLimit(request, 4096);
  if (!read.ok) return read.response;
  const device = validateSubscription(read.value);
  if (!device) return NextResponse.json({ error: 'This browser sent a subscription we cannot use.' }, { status: 400 });
  await saveDevice(auth.session.user.id, device);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await asking(request);
  if ('error' in auth) return auth.error;
  const read = await readJsonWithLimit(request, 4096);
  if (!read.ok) return read.response;
  const endpoint = validEndpoint((read.value as { endpoint?: unknown } | null)?.endpoint);
  if (!endpoint) return NextResponse.json({ error: 'Invalid endpoint' }, { status: 400 });
  await removeDevice(auth.session.user.id, endpoint);
  return NextResponse.json({ ok: true });
}
