import { describe, expect, it, vi } from 'vitest';

vi.mock('next-intl/middleware', () => ({
  default: () => () => {
    const headers = new Headers();
    return {
      headers,
      cookies: {
        set: () => {}
      }
    };
  }
}));

describe('proxy security guards', () => {
  it('blocks requests with Content-Encoding: br (CVE-2026-111497 mitigation)', async () => {
    const { proxy } = await import('@/proxy');
    const request = {
      nextUrl: { pathname: '/api/contact' },
      url: 'http://localhost:3000/api/contact',
      headers: new Headers({ 'content-encoding': 'br' }),
      cookies: { get: () => undefined }
    } as unknown as Parameters<typeof proxy>[0];

    const response = proxy(request);
    expect(response.status).toBe(415);
  });

  it('blocks requests with null bytes in URL (CVE-2026-105482 mitigation)', async () => {
    const { proxy } = await import('@/proxy');
    const request = {
      nextUrl: { pathname: '/api/contact%00payload' },
      url: 'http://localhost:3000/api/contact%00payload',
      headers: new Headers(),
      cookies: { get: () => undefined }
    } as unknown as Parameters<typeof proxy>[0];

    const response = proxy(request);
    expect(response.status).toBe(400);
  });

  it('allows standard requests through with security headers', async () => {
    const { proxy } = await import('@/proxy');
    const request = {
      nextUrl: { pathname: '/api/health' },
      url: 'http://localhost:3000/api/health',
      headers: new Headers(),
      cookies: { get: () => undefined }
    } as unknown as Parameters<typeof proxy>[0];

    const response = proxy(request);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Security-Policy')).toBeTruthy();
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
  });

  const visit = async (host: string, pathname: string) => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://vanaila.com');
    const { proxy } = await import('@/proxy');
    const response = proxy({
      nextUrl: { pathname, search: '?a=1' },
      url: `https://${host}${pathname}?a=1`,
      headers: new Headers({ host }),
      cookies: { get: () => ({ value: 'x' }) }
    } as unknown as Parameters<typeof proxy>[0]);
    vi.unstubAllEnvs();
    return response;
  };

  it('sends www to the main address and nothing else', async () => {
    const response = await visit('www.vanaila.com', '/about');
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://vanaila.com/about?a=1');
    expect((await visit('vanaila.com', '/about')).headers.get('location')).toBeNull();
    expect((await visit('www.evil.com', '/about')).headers.get('location')).toBeNull();
  });

  it('allows Google and Meta scripts on public pages only', async () => {
    expect((await visit('vanaila.com', '/about')).headers.get('Content-Security-Policy')).toContain('googletagmanager.com');
    expect((await visit('vanaila.com', '/admin/pages')).headers.get('Content-Security-Policy')).not.toContain('googletagmanager.com');
    expect((await visit('vanaila.com', '/about')).headers.get('Content-Security-Policy')).toContain('https://connect.facebook.net');
    expect((await visit('vanaila.com', '/admin/pages')).headers.get('Content-Security-Policy')).not.toContain('facebook');
  });

  it('keeps the demo businesses out of search results', async () => {
    expect((await visit('vanaila.com', '/templates-static/kantor-hukum.html')).headers.get('X-Robots-Tag')).toBe('noindex');
    expect((await visit('vanaila.com', '/templates-static/previews/a.jpg')).headers.get('X-Robots-Tag')).toBeNull();
  });
});
