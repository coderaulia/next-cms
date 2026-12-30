// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { hasAdminPermission } from '@/features/cms/adminPermissions';

const points = Array.from({ length: 30 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, value: i }));

const summary = (extra: Record<string, unknown> = {}) => ({
  version: 1,
  app: 'studio',
  generatedAt: '2026-12-01T08:00:00.000Z',
  stats: [{ id: 'users', label: 'Users', value: 123, kind: 'count' }],
  money: [{ id: 'revenue_month', label: 'Revenue this month', value: 150000, kind: 'idr' }],
  days: { label: 'New sign-ups', points },
  top: { label: 'Most used tools', rows: [{ label: 'CV Builder', value: 40 }] },
  attention: { total: 0, items: [] },
  ...extra
});

const reply = (body: unknown, status = 200) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

const fetchMock = vi.fn();

async function load() {
  return (await import('@/features/apps/summary')).getAppSummary;
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-01T08:00:00Z'));
  vi.stubEnv('STUDIO_SUMMARY_KEY', 'k'.repeat(32));
  vi.stubEnv('PSIKOTEST_SUMMARY_KEY', '');
  vi.stubEnv('STUDIO_API_URL', '');
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => reply(summary()));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const later = (seconds: number) => vi.setSystemTime(Date.now() + seconds * 1000);

describe('app summaries', () => {
  it('asks the app with its key and follows no redirect', async () => {
    const get = await load();
    expect(await get('studio')).toMatchObject({ status: 'ok', stale: false, ageSeconds: 0 });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://vanaila-studio-api.pages.dev/vanaila/summary');
    expect(options.headers.Authorization).toBe(`Bearer ${'k'.repeat(32)}`);
    expect(options.redirect).toBe('manual');
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it('is not connected without a key, and asks nothing', async () => {
    const get = await load();
    expect(await get('psikotest')).toEqual({ status: 'not_connected' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [{ error: 'not_configured' }, 503, 'not_connected'],
    [{ error: 'unauthorized' }, 401, 'wrong_key'],
    [{ error: 'failed' }, 500, 'unavailable'],
    [{ error: 'busy' }, 503, 'unavailable'],
    ['', 302, 'unavailable']
  ])('reads %j with status %i as %s', async (body, status, expected) => {
    fetchMock.mockImplementation(async () => reply(body, status));
    expect(await (await load())('studio')).toEqual({ status: expected });
  });

  it.each([
    ['is not JSON', '<html>'],
    ['is of another app', summary({ app: 'psikotest' })],
    ['has too few days', summary({ days: { label: 'x', points: points.slice(1) } })],
    ['has a value that is no number', summary({ stats: [{ id: 'a', label: 'a', value: '1', kind: 'count' }] })],
    ['is too large', summary({ padding: 'x'.repeat(300 * 1024) })]
  ])('is unavailable when the answer %s', async (_name, body) => {
    fetchMock.mockImplementation(async () => reply(body));
    expect(await (await load())('studio')).toEqual({ status: 'unavailable' });
  });

  it('is unavailable when the request fails or times out', async () => {
    fetchMock.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));
    expect(await (await load())('studio')).toEqual({ status: 'unavailable' });
  });

  it('drops links that leave the admin of the app, and fields outside the contract', async () => {
    const item = { kind: 'payment', title: 'Pro', detail: 'A name', at: '2026-12-01T00:00:00Z' };
    const urls = [
      'https://studio.vanaila.com/admin/payments',
      'https://studio.vanaila.com.evil.test/admin',
      'http://studio.vanaila.com/admin',
      'https://psikotest.vanaila.com/admin',
      'javascript:alert(1)'
    ];
    const items = urls.map((url, i) => ({ ...item, id: `p${i}`, url, email: 'a@b.test' }));
    fetchMock.mockImplementation(async () => reply(summary({ attention: { total: 5, items } })));

    const result = await (await load())('studio');
    if (result.status !== 'ok') throw new Error(result.status);
    expect(result.data.attention.items.map((entry) => entry.url)).toEqual([urls[0], undefined, undefined, undefined, undefined]);
    expect(JSON.stringify(result)).not.toContain('a@b.test');
  });

  it('keeps a good answer for 5 minutes and shares one request', async () => {
    const get = await load();
    await Promise.all([get('studio'), get('studio'), get('studio', { refresh: true })]);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    later(299);
    expect(await get('studio')).toMatchObject({ ageSeconds: 299 });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    later(2);
    await get('studio');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('skips the cache on refresh, at most once every 15 seconds', async () => {
    const get = await load();
    await get('studio');
    await get('studio', { refresh: true });
    later(14);
    await get('studio', { refresh: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    later(1);
    await get('studio', { refresh: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('does not keep a failure', async () => {
    fetchMock.mockImplementationOnce(async () => reply('', 500));
    const get = await load();
    expect(await get('studio')).toEqual({ status: 'unavailable' });
    expect(await get('studio')).toMatchObject({ status: 'ok' });
  });

  it('shows the older answer with its age when the app fails', async () => {
    const get = await load();
    await get('studio');
    later(600);
    fetchMock.mockImplementation(async () => reply('', 500));
    expect(await get('studio')).toMatchObject({ status: 'ok', stale: true, ageSeconds: 600 });
  });

  it('does not hide a wrong key behind old numbers', async () => {
    const get = await load();
    await get('studio');
    later(600);
    fetchMock.mockImplementation(async () => reply('', 401));
    expect(await get('studio')).toEqual({ status: 'wrong_key' });
  });
});

describe('who may see the apps', () => {
  it('is admins and super admins only', () => {
    expect(hasAdminPermission('super_admin', 'apps:view')).toBe(true);
    expect(hasAdminPermission('admin', 'apps:view')).toBe(true);
    expect(hasAdminPermission('editor', 'apps:view')).toBe(false);
    expect(hasAdminPermission('analyst', 'apps:view')).toBe(false);
  });

  it('refuses the route without a session, and knows no other app', async () => {
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('CMS_ADMIN_TOKEN', 'secure-token');
    vi.stubEnv('CMS_ENABLE_DEV_AUTH', 'true');
    const { GET } = await import('@/app/api/admin/apps/[app]/route');
    const ask = (app: string, headers: Record<string, string> = {}) =>
      GET(new Request(`http://localhost/api/admin/apps/${app}`, { headers }), { params: Promise.resolve({ app }) });

    expect((await ask('studio')).status).toBe(401);
    expect((await ask('other', { 'x-admin-token': 'secure-token' })).status).toBe(404);
    expect((await ask('studio', { 'x-admin-token': 'secure-token' })).status).toBe(200);
  });
});
