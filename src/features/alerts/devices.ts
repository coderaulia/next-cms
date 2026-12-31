import { eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { pushDevicesTable } from '@/db/schema';

import { ensureAlertTables } from './tables';

/**
 * When sessions of someone are ended, for example of a lost phone. We don't know which device had which session, so all
 * of them stop; the ones still logged in come back by themselves within a day (`renewPush`).
 */
export async function forgetDevices(userId: string) {
  try {
    await ensureAlertTables();
    await getDb().delete(pushDevicesTable).where(eq(pushDevicesTable.userId, userId));
  } catch (error) {
    console.error('[alerts] devices not removed:', error instanceof Error ? error.name : 'unknown error');
  }
}
