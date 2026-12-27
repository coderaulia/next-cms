import { csrfFetch } from '@/lib/clientCsrf';

/** Calls the admin API. `error` is a sentence that can be shown as it is. */
export async function callAdmin<T = object>(path: string, method = 'GET', body?: unknown): Promise<({ ok: true } & T) | { ok: false; error: string }> {
  try {
    const response = await csrfFetch(`/api/admin/${path}`, {
      method,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    const answer = await response.json().catch(() => ({}));
    if (response.ok) return { ...answer, ok: true };
    if (response.status === 403) return { ok: false, error: 'Your role does not allow this.' };
    return { ok: false, error: answer.error ?? 'Something went wrong. Try again.' };
  } catch {
    return { ok: false, error: 'No connection. Nothing was saved.' };
  }
}
