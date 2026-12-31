import { inArray } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { adminUsersTable, notificationsTable } from '@/db/schema';
import { nowIso } from '@/features/cms/storeShared';
import { env } from '@/services/env';

import { alertPath } from './paths';
import { pushTo } from './push';
import { ensureAlertTables } from './tables';

/** What an alert says, in the bell and on the devices of admins. Keep it short: it can show on a locked screen. */
export type Alert = {
  title: string;
  message: string;
  /** What it is about; `alertPath` turns it into the page that opens. Deleting that thing deletes its alerts. */
  entityType: 'lead' | 'invitation' | 'customer';
  entityId: string;
};

/** Tells every active admin. Never throws and never makes the visitor wait long: a lost alert may not lose a lead. */
export async function alertAdmins(alert: Alert): Promise<void> {
  if (!env.databaseUrl) return;
  try {
    await ensureAlertTables();
    // An account that exists can log in: there is no switched-off state.
    const users = await getDb()
      .select({ id: adminUsersTable.id })
      .from(adminUsersTable)
      .where(inArray(adminUsersTable.role, ['admin', 'super_admin']));
    if (!users.length) return;
    const createdAt = nowIso();
    const { title, entityType, entityId } = alert;
    // A push message has a size limit, and a long name must not lose the alert.
    const message = alert.message.slice(0, 200);
    await getDb().insert(notificationsTable).values(
      users.map((user) => ({ id: crypto.randomUUID(), userId: user.id, type: entityType, title, message, entityType, entityId, read: false, createdAt }))
    );
    await pushTo(users.map((user) => user.id), {
      title,
      body: message,
      tag: `${entityType}:${entityId}`,
      path: alertPath(entityType, entityId) ?? '/admin'
    });
  } catch (error) {
    // The message of a database error can hold names, so only its kind is logged.
    console.error('[alerts] not sent:', error instanceof Error ? error.name : 'unknown error');
  }
}
