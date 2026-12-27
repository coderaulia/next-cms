import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

import { clientSiteAt, clientSiteFile, type ClientSite } from '@/config/client-sites';
import { routing } from '@/i18n/routing';
import { visitsFromIndonesia } from '@/i18n/visitorCountry';
import { env } from '@/services/env';
import { CSRF_COOKIE_NAME } from '@/services/securityConstants';

const intlMiddleware = createMiddleware(routing);

/**
 * Picks the language: the address (/id), then the visitor's own choice (cookie), then the country, then the browser.
 * The country counts as a browser set to Indonesian, so next-intl keeps doing the routing.
 */
function localized(request: NextRequest) {
  if (!visitsFromIndonesia(request.headers)) return intlMiddleware(request);
  const headers = new Headers(request.headers);
  headers.set('accept-language', 'id');
  return intlMiddleware(new NextRequest(request, { headers }));
}

// Routes that must NOT be locale-routed: admin UI, API, Next internals, and
// any file with an extension (sitemap.xml, robots.txt, feed.xml, favicon.ico).
function isNonLocalizedPath(pathname: string): boolean {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api') ||
    pathname === '/inv' ||
    pathname.startsWith('/inv/') ||
    pathname.startsWith('/_next') ||
    pathname.includes('.')
  );
}

// Google's tag (Ads and Analytics) and the Meta Pixel need these on public pages. They only load when the owner has filled in an id.
const tagScripts =
  'https://connect.facebook.net https://*.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com';
const tagFrames = 'https://www.googletagmanager.com https://td.doubleclick.net https://www.facebook.com';

/** The site has one address: "www." goes to the bare domain, unless the site itself is set up on "www.". */
function withoutWww(request: NextRequest) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  let main = '';
  try {
    main = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? '').host;
  } catch {
    return null;
  }
  if (host.toLowerCase() !== `www.${main}`) return null;
  return NextResponse.redirect(`https://${main}${request.nextUrl.pathname}${request.nextUrl.search}`, 301);
}

const contentSecurityPolicyBase = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'nonce-REPLACE_ME_NONCE'",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' https://fonts.gstatic.com data:",
  'media-src REPLACE_ME_MEDIA',
  "connect-src 'self' https:",
  "frame-src 'self'",
  "worker-src 'self' blob:",
  'upgrade-insecure-requests'
];

// "sandbox" without allow-same-origin: a client's page cannot reach the cookies or the admin of this site.
const clientSiteSecurityPolicy = [
  'sandbox allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox',
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: https:",
  "media-src 'self'",
  "font-src https://fonts.gstatic.com data:"
].join('; ');

/** Our own files, and the storage a couple's song may be served from. */
function mediaSources() {
  const stores = [env.r2PublicUrl, env.supabaseUrl].flatMap((address) => {
    try {
      return [new URL(address).origin];
    } catch {
      return [];
    }
  });
  return ["'self'", ...new Set(stores)].join(' ');
}

/** Websites we host for businesses without a domain, at /w/<slug>. */
function clientSite(request: NextRequest, site: ClientSite) {
  if (site.movedTo) return NextResponse.redirect(site.movedTo, 308);
  const response = NextResponse.rewrite(new URL(clientSiteFile(site.slug), request.url));
  response.headers.set('Content-Security-Policy', clientSiteSecurityPolicy);
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  if (site.concept) response.headers.set('X-Robots-Tag', 'noindex');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return response;
}

function generateNonce() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

function generateCsrfToken() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Block null-byte injection (CVE-2026-105482) in URL paths or query strings
  if (pathname.includes('\0') || request.url.includes('%00')) {
    return new NextResponse('Bad Request', { status: 400 });
  }

  // Reject compressed request bodies (defense-in-depth against CVE-2026-111497
  // Brotli decoder out-of-bounds write / "Node2Shell"). This CMS does not accept
  // Brotli-compressed request payloads.
  const contentEncoding = request.headers.get('content-encoding')?.toLowerCase();
  if (contentEncoding && (contentEncoding.includes('br') || contentEncoding.includes('brotli'))) {
    return new NextResponse('Unsupported Content-Encoding', { status: 415 });
  }

  const mainAddress = withoutWww(request);
  if (mainAddress) return mainAddress;

  const hosted = clientSiteAt(pathname);
  if (hosted) return clientSite(request, hosted);

  const isPublicPage = !isNonLocalizedPath(pathname);
  const nonce = generateNonce();
  const csp = contentSecurityPolicyBase
    .map((rule) => {
      if (!isPublicPage) return rule;
      if (rule.startsWith('script-src ')) return `${rule} ${tagScripts}`;
      return rule.startsWith('frame-src ') ? `${rule} ${tagFrames}` : rule;
    })
    .join('; ')
    .replace(/REPLACE_ME_NONCE/g, nonce)
    .replace('REPLACE_ME_MEDIA', mediaSources());

  // Public pages go through next-intl routing; everything else passes through.
  // Security headers + CSRF below are applied to whichever response we return.
  const response = isPublicPage ? localized(request) : NextResponse.next();

  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('x-nonce', nonce);
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-site');

  // Pages under /w count as another site, so they may only load files that allow it.
  if (pathname.startsWith('/sites/')) response.headers.set('Cross-Origin-Resource-Policy', 'cross-origin');

  // The live templates show made-up businesses. Their page under /templates is what people should find.
  if (pathname.startsWith('/templates-static/') && pathname.endsWith('.html')) {
    response.headers.set('X-Robots-Tag', 'noindex');
  }

  // Wedding invitations: the address is the guest's own key, so it stays out of search engines, caches and the
  // referrer that other sites receive. The camera is for the photobooth, and at the door for the guests' codes.
  if (pathname.startsWith('/inv/')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'same-origin');
    response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()');
    // The examples hold nobody's data. The page about the invitations shows them in a phone.
    if (/^\/inv\/contoh(\/|$)/.test(pathname)) {
      response.headers.set('X-Frame-Options', 'SAMEORIGIN');
      response.headers.set('Content-Security-Policy', csp.replace("frame-ancestors 'none'", "frame-ancestors 'self'"));
    }
  }

  // Both pages show an invitation in a frame, with its photobooth.
  if (/^\/(id\/)?(wedding-invitations|my-invitations)(\/|$)/.test(pathname)) {
    response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()');
  }

  // Photos of invitations are kept in shared caches, which must not hold someone's cookie.
  if (pathname.startsWith('/media/invitations/')) return response;

  const csrfToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  if (!csrfToken) {
    response.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });
  }

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin') || pathname.startsWith('/api/contact') || pathname.startsWith('/api/invitations')) {
    response.headers.set('Cache-Control', 'no-store');
  }

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
