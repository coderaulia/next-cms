import { createHash } from 'node:crypto';

import { and, desc, eq, inArray } from 'drizzle-orm';
import { generateVAPIDKeys, sendNotification } from 'web-push';

import { getDb } from '@/db/client';
import { pushDevicesTable as devices, pushKeysTable as keys } from '@/db/schema';
import { nowIso } from '@/features/cms/storeShared';
import { env } from '@/services/env';

import type { PushSubscriptionInput } from './subscription';
import { ensureAlertTables } from './tables';

const devicesPerUser = 10;
const deviceId = (endpoint: string) => createHash('sha256').update(endpoint).digest('hex');

/** Made once. When two servers make them at the same moment, the first one stored wins. */
async function vapidKeys() {
  await ensureAlertTables();
  const read = async () => (await getDb().select().from(keys).where(eq(keys.id, 'vapid')).limit(1))[0];
  const known = await read();
  if (known) return known;
  await getDb().insert(keys).values({ id: 'vapid', ...generateVAPIDKeys(), createdAt: nowIso() }).onConflictDoNothing();
  return read();
}

export const publicPushKey = async () => (await vapidKeys()).publicKey;

/** Push services ask who is sending. Apple refuses anything that is not a real https or mailto address. */
export function pushSubject(siteUrl = env.siteUrl) {
  try {
    const url = new URL(siteUrl);
    if (url.protocol === 'https:' && url.hostname.includes('.') && url.hostname !== '127.0.0.1') return url.origin;
  } catch {}
  return 'https://vanaila.com';
}

/** An endpoint belongs to whoever subscribed it last. Above the limit, the device not seen for longest goes. */
export async function saveDevice(userId: string, device: PushSubscriptionInput) {
  await ensureAlertTables();
  const row = { userId, ...device, createdAt: nowIso() };
  await getDb().insert(devices).values({ id: deviceId(device.endpoint), ...row }).onConflictDoUpdate({ target: devices.id, set: row });
  const old = await getDb().select({ id: devices.id }).from(devices).where(eq(devices.userId, userId)).orderBy(desc(devices.createdAt)).offset(devicesPerUser);
  if (old.length) await getDb().delete(devices).where(inArray(devices.id, old.map((item) => item.id)));
}

export async function removeDevice(userId: string, endpoint: string) {
  await ensureAlertTables();
  await getDb().delete(devices).where(and(eq(devices.id, deviceId(endpoint)), eq(devices.userId, userId)));
}

export type PushMessage = { title: string; body: string; tag: string; path: string };

/** Sends to every device of these users and answers how many took it. */
export async function pushTo(userIds: string[], message: PushMessage): Promise<number> {
  if (!userIds.length) return 0;
  await ensureAlertTables();
  const list = await getDb().select().from(devices).where(inArray(devices.userId, userIds));
  if (!list.length) return 0;
  const { publicKey, privateKey } = await vapidKeys();
  const options = { vapidDetails: { subject: pushSubject(), publicKey, privateKey }, TTL: 86_400, timeout: 8000 };
  const results = await Promise.allSettled(
    list.map(async ({ id, endpoint, p256dh, auth }) => {
      try {
        await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(message), options);
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        // The browser gave up this subscription.
        if (status === 404 || status === 410) await getDb().delete(devices).where(eq(devices.id, id));
        else console.error('[alerts] push failed:', status ?? 'no answer');
        throw error;
      }
    })
  );
  return results.filter((result) => result.status === 'fulfilled').length;
}
