import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  users: [] as { id: string }[],
  devices: [] as { id: string; endpoint: string; p256dh: string; auth: string }[],
  inserted: [] as unknown[],
  deleted: 0,
  fail: false
}));
const send = vi.hoisted(() => vi.fn());

vi.mock('web-push', () => ({ sendNotification: send, generateVAPIDKeys: () => ({ publicKey: 'pub', privateKey: 'priv' }) }));
vi.mock('@/features/alerts/tables', () => ({ ensureAlertTables: async () => undefined }));
vi.mock('@/db/client', async () => {
  const { adminUsersTable, pushDevicesTable } = await import('@/db/schema');
  return {
    getDb: () => ({
      select: () => ({
        from: (table: unknown) => ({
          where: () => {
            if (state.fail) throw new Error('down');
            if (table === adminUsersTable) return Promise.resolve(state.users);
            if (table === pushDevicesTable) return Promise.resolve(state.devices);
            return { limit: () => Promise.resolve([{ publicKey: 'pub', privateKey: 'priv' }]) };
          }
        })
      }),
      insert: () => ({ values: async (rows: unknown) => void state.inserted.push(rows) }),
      delete: () => ({ where: async () => void state.deleted++ })
    })
  };
});

import { alertAdmins } from '@/features/alerts/alerts';
import { alertPath } from '@/features/alerts/paths';
import { pushSubject } from '@/features/alerts/push';
import { validateSubscription, validEndpoint } from '@/features/alerts/subscription';

const key = (bytes: number, first = 4) => Buffer.concat([Buffer.from([first]), randomBytes(bytes - 1)]).toString('base64url');
const keys = { p256dh: key(65), auth: key(16) };

describe('push subscriptions', () => {
  it('accepts the push services of the browsers', () => {
    for (const endpoint of [
      'https://fcm.googleapis.com/fcm/send/abc:def',
      'https://updates.push.services.mozilla.com/wpush/v2/abc',
      'https://web.push.apple.com/QGx',
      'https://wns2-par02p.notify.windows.com/w/?token=abc%3d'
    ]) {
      expect(validateSubscription({ endpoint, keys })).toEqual({ endpoint, ...keys });
    }
  });

  it('refuses every other address', () => {
    for (const endpoint of [
      'http://fcm.googleapis.com/x',
      'https://localhost/x',
      'https://127.0.0.1/x',
      'https://fcm.googleapis.com.evil.com/x',
      'https://evilpush.apple.com/x',
      'https://fcm.googleapis.com@evil.com/x',
      'https://user:pw@fcm.googleapis.com/x',
      'https://fcm.googleapis.com:8443/x',
      'https://evil.com\\@fcm.googleapis.com/x',
      'https://evil.com/?https://fcm.googleapis.com',
      'https://fcm.googleapis.com/' + 'a'.repeat(1100),
      ' https://fcm.googleapis.com/x',
      42
    ]) {
      expect(validEndpoint(endpoint), String(endpoint)).toBeNull();
    }
  });

  it('refuses keys of the wrong length or alphabet', () => {
    const endpoint = 'https://fcm.googleapis.com/x';
    for (const bad of [{ ...keys, p256dh: key(64) }, { ...keys, p256dh: key(65, 2) }, { ...keys, auth: key(15) }, { ...keys, auth: '!'.repeat(22) }]) {
      expect(validateSubscription({ endpoint, keys: bad })).toBeNull();
    }
    expect(validateSubscription({ endpoint })).toBeNull();
    expect(validateSubscription(null)).toBeNull();
  });

  it('names a sender that Apple accepts', () => {
    expect(pushSubject('https://example.com/path')).toBe('https://example.com');
    for (const url of ['http://localhost:3000', 'https://localhost', 'http://example.com', 'nonsense']) {
      expect(pushSubject(url)).toBe('https://vanaila.com');
    }
  });
});

describe('alertAdmins', () => {
  const alert = { title: 'New lead', message: 'Sari, Business websites', entityType: 'lead' as const, entityId: 'l1' };
  const device = (id: string) => ({ id, endpoint: `https://fcm.googleapis.com/${id}`, ...keys });

  beforeEach(() => {
    vi.stubEnv('DATABASE_URL', 'postgres://example.com/test');
    Object.assign(state, { users: [{ id: 'a' }, { id: 'b' }], devices: [device('d1'), device('d2')], inserted: [], deleted: 0, fail: false });
    send.mockReset();
    send.mockResolvedValue({});
  });

  it('writes one row per admin in one insert, then pushes to their devices', async () => {
    await alertAdmins(alert);
    expect(state.inserted).toHaveLength(1);
    expect(state.inserted[0]).toMatchObject([{ userId: 'a', read: false, entityId: 'l1' }, { userId: 'b' }]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(JSON.parse(send.mock.calls[0][1])).toEqual({
      title: 'New lead', body: 'Sari, Business websites', tag: 'lead:l1', path: '/admin/contact-submissions'
    });
    expect(send.mock.calls[0][2]).toMatchObject({ TTL: 86400, timeout: 8000 });
  });

  it('drops a device that is gone and keeps one that only failed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    send.mockRejectedValueOnce({ statusCode: 410 }).mockRejectedValueOnce({ statusCode: 500 });
    await alertAdmins(alert);
    expect(state.deleted).toBe(1);
  });

  it('never throws, and does nothing without a database', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    state.fail = true;
    await expect(alertAdmins(alert)).resolves.toBeUndefined();
    vi.stubEnv('DATABASE_URL', '');
    state.fail = false;
    await alertAdmins(alert);
    expect(state.inserted).toHaveLength(0);
  });

  it('opens the right page', () => {
    expect(alertPath('customer', 'c1')).toBe('/admin/invitations');
    expect(alertPath('invitation', 'i1')).toBe('/admin/invitations/i1');
    expect(alertPath(null, null)).toBeNull();
  });
});

describe('admin service worker', () => {
  it('only opens our own admin pages, and handles no requests', async () => {
    const handlers: Record<string, (event: unknown) => void> = {};
    const openWindow = vi.fn();
    const self = {
      location: { origin: 'https://example.com' },
      addEventListener: (name: string, handler: (event: unknown) => void) => void (handlers[name] = handler),
      clients: { matchAll: async () => [], openWindow }
    };
    new Function('self', 'URL', readFileSync('public/admin-sw.js', 'utf8'))(self, URL);
    expect(handlers.fetch).toBeUndefined();

    const click = async (path: string) => {
      let done: Promise<unknown> = Promise.resolve();
      handlers.notificationclick({ notification: { close() {}, data: { path } }, waitUntil: (work: Promise<unknown>) => void (done = work) });
      await done;
      return openWindow.mock.lastCall?.[0];
    };
    expect(await click('/admin/invitations/i1')).toBe('/admin/invitations/i1');
    for (const path of ['https://evil.com/admin', '//evil.com/admin', '/administrator', '/admin/../inv/x', '/']) {
      expect(await click(path), path).toBe('/admin');
    }
  });
});
