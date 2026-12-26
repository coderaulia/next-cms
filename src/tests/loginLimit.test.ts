import { beforeEach, describe, expect, it, vi } from 'vitest';

import { changesPublishing } from '@/features/cms/adminPermissions';
import { countLogin, forgetLogins } from '@/services/requestSecurity';

const from = (ip: string) => new Request('http://localhost', { method: 'POST', headers: { 'x-forwarded-for': ip } });
const attempt = (ip: string, email = 'owner@example.com') => countLogin(from(ip), 'login', email, 5, 60_000);

describe('login attempts', () => {
  beforeEach(() => {
    globalThis.__cmsRateLimits?.clear();
    vi.stubEnv('TRUSTED_PROXY_COUNT', '1');
    return () => vi.unstubAllEnvs();
  });

  it('counts attempts made at the same moment', async () => {
    const waits = await Promise.all(Array.from({ length: 50 }, () => attempt('1.1.1.1')));
    expect(waits.filter((wait) => wait === 0)).toHaveLength(5);
  });

  it('lets the owner in while a stranger is locked out', async () => {
    for (let i = 0; i < 100; i++) await attempt('6.6.6.6', 'Owner@example.com ');
    expect(await attempt('6.6.6.6')).toBeGreaterThan(0);
    expect(await attempt('1.1.1.1')).toBe(0);
  });

  it('stops guessing from many addresses', async () => {
    const waits = [];
    for (let i = 0; i < 60; i++) waits.push(await attempt(`9.9.9.${i}`));
    expect(waits.filter((wait) => wait === 0)).toHaveLength(50);
  });

  it('starts again after the right password', async () => {
    for (let i = 0; i < 5; i++) await attempt('1.1.1.1');
    await forgetLogins(from('1.1.1.1'), 'login', 'owner@example.com');
    expect(await attempt('1.1.1.1')).toBe(0);
  });
});

it('sees when a change puts something online', () => {
  expect(changesPublishing({ status: 'draft' }, { status: 'published' })).toBe(true);
  expect(changesPublishing({ status: 'draft' }, { status: 'draft', scheduledPublishAt: '2027-01-01' })).toBe(true);
  expect(changesPublishing({ status: 'published', scheduledPublishAt: null }, { status: 'published' })).toBe(false);
});
