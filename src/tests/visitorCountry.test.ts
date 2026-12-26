import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { isIndonesianIp } from '@/i18n/visitorCountry';
import { proxy } from '@/proxy';

const jakarta = '36.72.10.10';
const abroad = '8.8.8.8';
const phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/604.1';

function open(path: string, headers: Record<string, string>) {
  const response = proxy(new NextRequest(`https://vanaila.com${path}`, { headers: { 'user-agent': phone, 'accept-language': 'en-US', ...headers } }));
  const to = response.headers.get('location');
  return to ? to.replace('https://vanaila.com', '') : 'stays';
}

describe('visitor country', () => {
  it('knows Indonesian addresses', () => {
    for (const ip of [jakarta, '114.124.200.1', '::ffff:36.72.10.10', '2001:448a::1']) expect(isIndonesianIp(ip), ip).toBe(true);
    for (const ip of [abroad, '127.0.0.1', '2001:4860:4860::8888', '::1', '', 'unknown', '1.2.3', '999.1.1.1']) expect(isIndonesianIp(ip), ip).toBe(false);
  });

  it('opens Indonesian first in Indonesia, on the same page', () => {
    expect(open('/', { 'x-forwarded-for': jakarta })).toBe('/id');
    expect(open('/service?utm_source=ig', { 'x-forwarded-for': `${jakarta}, 10.0.0.1` })).toBe('/id/service?utm_source=ig');
    expect(open('/id/service', { 'x-forwarded-for': jakarta })).toBe('stays');
  });

  it('keeps the language a visitor chose', () => {
    expect(open('/', { 'x-forwarded-for': jakarta, cookie: 'NEXT_LOCALE=en' })).toBe('stays');
  });

  it('follows the browser elsewhere', () => {
    expect(open('/', { 'x-forwarded-for': abroad })).toBe('stays');
    expect(open('/', { 'x-forwarded-for': abroad, 'accept-language': 'id-ID,id;q=0.9' })).toBe('/id');
  });

  it('lets search engines and the admin through', () => {
    expect(open('/', { 'x-forwarded-for': jakarta, 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' })).toBe('stays');
    expect(open('/admin/login', { 'x-forwarded-for': jakarta })).toBe('stays');
  });
});
