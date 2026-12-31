import { and, count, desc, eq, lt, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { notificationsTable as table } from '@/db/schema';
import { ensureAlertTables } from '@/features/alerts/tables';
import { env } from '@/services/env';

export type Notification = typeof table.$inferSelect;

/** One page of a user's notifications, with the number of unread ones among all of them. */
export async function listNotifications(userId: string, limit: number, offset: number) {
  await ensureAlertTables();
  const mine = eq(table.userId, userId);
  const [notifications, [{ unread }]] = await Promise.all([
    getDb().select().from(table).where(mine).orderBy(desc(table.createdAt)).limit(limit).offset(offset),
    getDb().select({ unread: count() }).from(table).where(and(mine, eq(table.read, false)))
  ]);
  return { notifications, unread };
}

const own = (id: string, userId: string) => and(eq(table.id, id), eq(table.userId, userId));

export async function markNotificationAsRead(id: string, userId: string) {
  await ensureAlertTables();
  return (await getDb().update(table).set({ read: true }).where(own(id, userId)).returning({ id: table.id })).length > 0;
}

export async function markAllNotificationsAsRead(userId: string) {
  await ensureAlertTables();
  await getDb().update(table).set({ read: true }).where(eq(table.userId, userId));
}

export async function deleteNotification(id: string, userId: string) {
  await ensureAlertTables();
  return (await getDb().delete(table).where(own(id, userId)).returning({ id: table.id })).length > 0;
}

async function exists() {
  const found = await getDb().execute<{ name: string | null }>(sql`select to_regclass('public.notifications')::text as name`);
  return Boolean(found.rows[0]?.name);
}

/** Alerts hold a name, so they go with what they are about. Never throws: the thing itself is already deleted. */
export async function forgetAlerts(entityType: 'lead' | 'invitation' | 'customer', entityId: string) {
  if (!env.databaseUrl) return;
  try {
    if (await exists()) await getDb().delete(table).where(and(eq(table.entityType, entityType), eq(table.entityId, entityId)));
  } catch (error) {
    console.error('[alerts] not deleted:', error instanceof Error ? error.name : 'unknown error');
  }
}

export async function deleteOldNotifications(days = 90) {
  if (!(await exists())) return;
  await getDb().delete(table).where(lt(table.createdAt, new Date(Date.now() - days * 86_400_000).toISOString()));
}
