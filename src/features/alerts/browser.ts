/** What the admin's browser does for alerts. Public pages never import this. */
import { csrfFetch } from '@/lib/clientCsrf';

const api = '/api/admin/notifications/push';
const sentKey = 'admin-push-sent';

export type PushState = 'unsupported' | 'install' | 'blocked' | 'off' | 'on';

export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** An iPhone or iPad only offers push to a site opened from the Home Screen. */
function needsHomeScreen() {
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!apple) return false;
  return !(navigator as { standalone?: boolean }).standalone && !window.matchMedia?.('(display-mode: standalone)').matches;
}

async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration('/admin');
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function pushState(): Promise<PushState> {
  if (needsHomeScreen()) return 'install';
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return Notification.permission === 'granted' && (await currentSubscription()) ? 'on' : 'off';
}

async function send(method: string, body?: unknown, path = api) {
  const response = await csrfFetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const answer = (await response.json().catch(() => ({}))) as { error?: string; publicKey?: string };
  if (!response.ok) throw new Error(answer.error || 'That did not work. Try again.');
  return answer;
}

async function save(subscription: PushSubscription) {
  await send('POST', subscription.toJSON());
  localStorage.setItem(sentKey, String(Date.now()));
}

/** Gets the worker and our key ready, so that the click can ask for permission and subscribe right away. */
export async function preparePush() {
  const { publicKey } = await send('GET');
  await navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' });
  return publicKey!;
}

/** Call from a click: browsers only ask for permission then. */
export async function turnOnPush(publicKey: string) {
  if ((await Notification.requestPermission()) !== 'granted') return;
  const registration = await navigator.serviceWorker.ready;
  const bytes = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));
  const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
  await save(subscription);
}

export async function turnOffPush() {
  const subscription = await currentSubscription();
  if (!subscription) return;
  // First in the browser: from then on nothing arrives here, even when the server cannot be told.
  await subscription.unsubscribe();
  localStorage.removeItem(sentKey);
  await send('DELETE', { endpoint: subscription.endpoint });
}

export const testPush = () => send('POST', undefined, `${api}/test`);

/** Sends the subscription again at most once a day, so that a row lost on the server comes back. */
export async function renewPush() {
  try {
    if (!pushSupported() || Notification.permission !== 'granted') return;
    if (Date.now() - Number(localStorage.getItem(sentKey)) < 86_400_000) return;
    const subscription = await currentSubscription();
    if (subscription) await save(subscription);
  } catch {
    // Tried again on the next visit.
  }
}

/** For logging out. Best effort, and never longer than this, so that logging out always works. */
export async function dropPush(timeoutMs = 2000) {
  await Promise.race([turnOffPush().catch(() => undefined), new Promise((resolve) => setTimeout(resolve, timeoutMs))]);
}
