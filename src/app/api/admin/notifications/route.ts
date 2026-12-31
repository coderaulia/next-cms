import { NextResponse } from 'next/server';

import { assertAdminPermission } from '@/features/cms/adminAuth';
import { deleteNotification, listNotifications, markAllNotificationsAsRead, markNotificationAsRead } from '@/features/cms/notifications';
import { env } from '@/services/env';
import { readJsonWithLimit } from '@/services/requestSecurity';

const notFound = () => NextResponse.json({ error: 'Notification not found' }, { status: 404 });

const whole = (value: string | null, fallback: number, max: number) => {
  const number = Number.parseInt(value ?? '', 10);
  return Number.isFinite(number) && number >= 0 ? Math.min(number, max) : fallback;
};

export async function GET(request: Request) {
  const auth = await assertAdminPermission(request, 'dashboard:view');
  if ('error' in auth) return auth.error;
  if (!env.databaseUrl) return NextResponse.json({ notifications: [], unread: 0 });

  const { searchParams } = new URL(request.url);
  return NextResponse.json(
    await listNotifications(auth.session.user.id, whole(searchParams.get('limit'), 20, 100), whole(searchParams.get('offset'), 0, 10_000))
  );
}

export async function DELETE(request: Request) {
  const auth = await assertAdminPermission(request, 'dashboard:view');
  if ('error' in auth) return auth.error;

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Notification ID required' }, { status: 400 });
  if (!env.databaseUrl || !(await deleteNotification(id, auth.session.user.id))) return notFound();
  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  const auth = await assertAdminPermission(request, 'dashboard:view');
  if ('error' in auth) return auth.error;

  const read = await readJsonWithLimit(request, 1024);
  if (!read.ok) return read.response;
  const body = (read.value ?? {}) as { action?: unknown; notificationId?: unknown };

  if (body.action === 'mark_all_read') {
    if (env.databaseUrl) await markAllNotificationsAsRead(auth.session.user.id);
    return NextResponse.json({ success: true });
  }
  if (body.action === 'mark_read' && typeof body.notificationId === 'string') {
    if (!env.databaseUrl || !(await markNotificationAsRead(body.notificationId, auth.session.user.id))) return notFound();
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
