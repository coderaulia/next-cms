export type PushSubscriptionInput = { endpoint: string; p256dh: string; auth: string };

/**
 * Our server sends requests to the address a browser gives us, so only the push services of the browsers are accepted.
 */
const pushHosts = ['fcm.googleapis.com', 'updates.push.services.mozilla.com'];
const pushDomains = ['.push.services.mozilla.com', '.push.apple.com', '.notify.windows.com'];

export function validEndpoint(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 1024 || !/^https:\/\/[!-~]+$/.test(value) || value.includes('\\')) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.port || url.hash) return null;
    const host = url.hostname;
    return pushHosts.includes(host) || pushDomains.some((domain) => host.endsWith(domain)) ? url.href : null;
  } catch {
    return null;
  }
}

/** base64url of exactly this many bytes, with or without padding. */
function keyOf(value: unknown, bytes: number) {
  if (typeof value !== 'string' || value.length > 100 || !/^[A-Za-z0-9_-]+={0,2}$/.test(value)) return null;
  const key = Buffer.from(value, 'base64url');
  return key.length === bytes ? key : null;
}

export function validateSubscription(body: unknown): PushSubscriptionInput | null {
  const { endpoint, keys } = (body ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } | null };
  const address = validEndpoint(endpoint);
  // p256dh is an uncompressed point on the curve, which starts with 4.
  const p256dh = keyOf(keys?.p256dh, 65);
  const auth = keyOf(keys?.auth, 16);
  if (!address || !p256dh || p256dh[0] !== 4 || !auth) return null;
  return { endpoint: address, p256dh: p256dh.toString('base64url'), auth: auth.toString('base64url') };
}
