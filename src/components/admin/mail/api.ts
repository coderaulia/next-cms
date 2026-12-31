import { csrfFetch } from '@/lib/clientCsrf';

/** Calls the mail API. `message` is a sentence that can be shown as it is. */
export async function callMail<T>(path: string, body?: unknown): Promise<{ ok: true; data: T } | { ok: false; code: string; message: string }> {
  try {
    const response = await csrfFetch(`/api/admin/mail/${path}`, {
      cache: 'no-store',
      ...(body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    const answer = await response.json().catch(() => ({}));
    if (response.ok) return { ok: true, data: answer as T };
    const message = response.status === 403 ? 'Your role does not allow this.' : (answer.message ?? answer.error ?? 'Something went wrong. Try again.');
    return { ok: false, code: answer.error ?? '', message };
  } catch {
    return { ok: false, code: 'offline', message: 'No connection to the website. Try again.' };
  }
}

export const formatDate = (iso: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  const today = date.toDateString() === new Date().toDateString();
  return date.toLocaleString('en-GB', today ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' });
};
