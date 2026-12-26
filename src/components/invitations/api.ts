import { csrfFetch } from '@/lib/clientCsrf';

export type Answer<T> = ({ ok: true } & T) | { ok: false; error: string };

/** Calls /api/invitations. `error` is a short code; the texts are in src/content/invitationEditor.ts. */
export async function call<T = object>(path: string, admin: boolean, method = 'GET', body?: unknown): Promise<Answer<T>> {
  try {
    const response = await csrfFetch(`/api/invitations${path}${admin ? '?as=admin' : ''}`, {
      method,
      ...(body === undefined
        ? {}
        : body instanceof FormData
          ? { body }
          : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    const answer = await response.json().catch(() => ({}));
    if (response.ok) return { ok: true, ...answer };
    const code = response.status === 401 ? 'login' : answer.error;
    return { ok: false, error: path === '/session' && code === 'login' ? 'wrong' : (code ?? 'server') };
  } catch {
    return { ok: false, error: 'offline' };
  }
}

/** Phone photos are often 5 MB or more. The invitation needs far less, so they are made smaller before sending. */
export async function shrinkPhoto(file: File, longest = 1600): Promise<File> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.84));
  if (!blob) throw new Error('picture');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

export async function sendPhoto(invitationId: string, admin: boolean, file: File): Promise<Answer<{ url: string }>> {
  const form = new FormData();
  try {
    form.set('file', await shrinkPhoto(file));
  } catch {
    return { ok: false, error: 'picture' };
  }
  return call<{ url: string }>(`/${invitationId}/photos`, admin, 'POST', form);
}
