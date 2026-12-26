import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it, vi } from 'vitest';

import { clientSiteAt, clientSiteFile, clientSites } from '@/config/client-sites';

vi.mock('next-intl/middleware', () => ({ default: () => () => ({ headers: new Headers(), cookies: { set: () => {} } }) }));

describe('websites under /w', () => {
  it.each(clientSites.map((site) => [site.slug, site] as const))('%s has a page that is honest about itself', (slug, site) => {
    const file = `public${clientSiteFile(slug)}`;
    expect(existsSync(file)).toBe(true);
    const html = readFileSync(file, 'utf8');
    // Client sites cannot store anything in the browser: these calls would stop the page.
    expect(html).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    if (!site.concept) return;
    // The host may serve the file without the proxy, so the page itself says it too.
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('<script src="/sites/contoh.js"');
  });

  it('finds a site by its address', () => {
    expect(clientSiteAt('/w/tilu-rupa')?.name).toBe('Tilu Rupa');
    expect(clientSiteAt('/w/Tilu-Rupa/')?.name).toBe('Tilu Rupa');
    expect(clientSiteAt('/w/unknown')).toBeUndefined();
    expect(clientSiteAt('/w/tilu-rupa/more')).toBeUndefined();
    expect(clientSiteAt('/website-development')).toBeUndefined();
  });

  it('serves it cut off from the admin and out of search engines', async () => {
    const { proxy } = await import('@/proxy');
    const url = 'http://localhost:3000/w/tilu-rupa';
    const response = proxy({
      nextUrl: { pathname: '/w/tilu-rupa' },
      url,
      headers: new Headers(),
      cookies: { get: () => undefined }
    } as unknown as Parameters<typeof proxy>[0]);
    const policy = response.headers.get('Content-Security-Policy') ?? '';
    expect(response.headers.get('x-middleware-rewrite')).toBe('http://localhost:3000/sites/tilu-rupa/index.html');
    expect(policy).toMatch(/^sandbox allow-scripts/);
    expect(policy).not.toContain('allow-same-origin');
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(response.headers.get('set-cookie')).toBeNull();
  });
});
