import { S3Client } from '@aws-sdk/client-s3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/media/invitations/[file]/route';
import { newPhotoName } from '@/features/invitations/keys';
import { deleteUploadedMedia, saveUploadedMedia } from '@/services/mediaStorage';

const file = `${newPhotoName()}.jpg`;
const storageKey = `media/invitations/${file}`;
const photo = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1])], 'x.jpg', { type: 'image/jpeg' });
const open = (name: string) => GET(new Request('http://localhost'), { params: Promise.resolve({ file: name }) });

describe('photos in a private R2 bucket', () => {
  const send = vi.fn();
  beforeEach(() => {
    for (const name of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET']) vi.stubEnv(name, 'test');
    vi.stubEnv('R2_PUBLIC_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.com');
    send.mockReset().mockResolvedValue({});
    vi.spyOn(S3Client.prototype, 'send').mockImplementation(send);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('keeps the photo in R2 and gives it an address on this website', async () => {
    const stored = await saveUploadedMedia(photo(), { storageKey, shownBySite: true });
    expect(stored).toMatchObject({ storageProvider: 'r2', url: `https://example.com/${storageKey}` });
    expect(send.mock.calls[0][0].input).toMatchObject({ Key: storageKey, ContentType: 'image/jpeg' });
  });

  it('deletes it there too', async () => {
    await deleteUploadedMedia(storageKey, 'r2');
    expect(send.mock.calls[0][0].input).toMatchObject({ Key: storageKey });
  });

  it('shows only invitation photos', async () => {
    for (const name of ['../secret.jpg', 'short.jpg', file.replace('.jpg', '.html'), file.replace('.jpg', '.constructor'), `${file}.png`]) {
      expect((await open(name)).status).toBe(404);
    }
    expect(send).not.toHaveBeenCalled();
  });

  it('says so when a photo is gone or R2 does not answer', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    send.mockRejectedValueOnce(Object.assign(new Error(), { name: 'NoSuchKey' }));
    expect((await open(file)).status).toBe(404);
    send.mockRejectedValueOnce(new Error('down'));
    const answer = await open(file);
    expect([answer.status, answer.headers.get('cache-control')]).toEqual([502, 'no-store']);
  });
});
