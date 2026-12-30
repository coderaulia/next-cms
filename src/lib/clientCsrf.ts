import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '@/services/securityConstants';

function readCookie(name: string) {
  if (typeof document === 'undefined') return '';

  const pairs = document.cookie
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean);

  for (const pair of pairs) {
    const separator = pair.indexOf('=');
    const key = separator === -1 ? pair : pair.slice(0, separator);
    if (key !== name) continue;

    const raw = separator === -1 ? '' : pair.slice(separator + 1);
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }

  return '';
}

function writeCookie(name: string, value: string) {
  if (typeof document === 'undefined') return;

  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${secure}`;
}

function generateToken() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

function ensureCsrfToken() {
  const existing = readCookie(CSRF_COOKIE_NAME);
  if (existing) {
    return existing;
  }

  const generated = generateToken();
  writeCookie(CSRF_COOKIE_NAME, generated);
  return generated;
}

function isMutationMethod(method: string | undefined) {
  const normalized = (method || 'GET').toUpperCase();
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(normalized);
}

export function getCsrfToken() {
  return ensureCsrfToken();
}

export function withCsrfHeaders(headers: HeadersInit | undefined, method: string | undefined) {
  const next = new Headers(headers ?? {});
  if (isMutationMethod(method)) {
    const token = ensureCsrfToken();
    if (token) {
      next.set(CSRF_HEADER_NAME, token);
    }
  }
  return next;
}

/** Sent when the admin API answers that nobody is signed in any more. AdminShell reacts to it. */
export const SESSION_EXPIRED_EVENT = 'cms:session-expired';

function isAdminApi(input: RequestInfo | URL) {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url;
  return url.includes('/api/admin/') && !url.includes('/api/admin/auth');
}

export async function csrfFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const method = init.method ?? 'GET';
  const headers = withCsrfHeaders(init.headers, method);
  const response = await fetch(input, { ...init, headers });
  if (response.status === 401 && isAdminApi(input)) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  return response;
}
