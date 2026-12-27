import { songMb, songSourceMb } from '@/config/invitation-options';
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

/** Phone photos are often 5 MB or more, so each is made smaller before sending until it fits the package. */
export async function shrinkPhoto(file: File, maxBytes: number): Promise<File> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  try {
    for (const [longest, quality] of [[1600, 0.84], [1600, 0.7], [1280, 0.7], [1024, 0.6]]) {
      const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
      canvas.width = Math.max(1, Math.round(picture.width * scale));
      canvas.height = Math.max(1, Math.round(picture.height * scale));
      const context = canvas.getContext('2d')!;
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
      if (blob && blob.size <= maxBytes) return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
    }
  } finally {
    picture.close();
  }
  throw new Error('picture');
}

export async function sendPhoto(invitationId: string, admin: boolean, file: File, maxMb: number): Promise<Answer<{ url: string }>> {
  const form = new FormData();
  try {
    form.set('file', await shrinkPhoto(file, maxMb * 1024 * 1024));
  } catch {
    return { ok: false, error: 'picture' };
  }
  return call<{ url: string }>(`/${invitationId}/photos`, admin, 'POST', form);
}

export async function sendSong(invitationId: string, admin: boolean, file: File): Promise<Answer<{ url: string }>> {
  const maxBytes = songMb * 1024 * 1024;
  if (file.size > songSourceMb * 1024 * 1024) return { ok: false, error: 'songSize' };
  const send = (mp3: File) => {
    const form = new FormData();
    form.set('file', mp3);
    form.set('allowed', 'yes');
    return call<{ url: string }>(`/${invitationId}/song`, admin, 'POST', form);
  };
  if (file.size <= maxBytes) {
    const answer = await send(file);
    if (answer.ok || answer.error !== 'song') return answer;
  }
  // Too large, or not an MP3 whatever its name says: phones often save songs as M4A.
  try {
    return await send(await (await import('./makeMp3')).makeMp3(file, maxBytes));
  } catch {
    return { ok: false, error: 'song' };
  }
}
