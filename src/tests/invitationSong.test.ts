// @vitest-environment node
import { S3Client } from '@aws-sdk/client-s3';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/media/invitations/[file]/route';
import { newPhotoName } from '@/features/invitations/keys';
import { cleanMp3 } from '@/features/invitations/song';
import { proxy } from '@/proxy';
import { saveUploadedMedia } from '@/services/mediaStorage';

/** MPEG 1 layer III, 128 kbit/s at 44100 Hz: 417 bytes. */
const frame = () => {
  const bytes = new Uint8Array(417);
  bytes.set([0xff, 0xfb, 0x90, 0x00]);
  return bytes;
};
const join = (...parts: (Uint8Array | number[] | string)[]) =>
  new Uint8Array(Buffer.concat(parts.map((part) => Buffer.from(part as Uint8Array))));
const sound = join(...Array.from({ length: 30 }, frame));
/** An ID3v2 tag with 200 bytes in it */
const tag = join('ID3', [4, 0, 0, 0, 0, 1, 72], `<script>${'x'.repeat(192)}`);

describe('a song', () => {
  it('keeps only the sound of an MP3', () => {
    expect(cleanMp3(sound)).toEqual(sound);
    expect(cleanMp3(join(tag, sound))).toEqual(sound);
    expect(cleanMp3(join(tag, new Uint8Array(100), sound, 'TAG', new Uint8Array(125)))).toEqual(sound);
    expect(cleanMp3(join(sound, frame().subarray(0, 100)))).toEqual(sound);
  });

  it('reads real songs with other pieces in them, and leaves those out', () => {
    const cut = frame().subarray(200).fill(7);
    expect(cleanMp3(join(tag, cut, sound))).toEqual(sound);
    expect(cleanMp3(join(tag, sound, tag, cut, sound))).toEqual(join(sound, sound));
    const long = join(...Array.from({ length: 30 }, () => sound));
    expect(cleanMp3(join(long, 'APETAGEX', new Uint8Array(200_000).fill(9)))).toEqual(long);
    expect(cleanMp3(join('<html><script></script>', sound))).toEqual(sound);
  });

  it('refuses everything else, whatever it is called', () => {
    for (const bad of [
      new Uint8Array(0), join('<!doctype html><script></script>'), join('MZ', new Uint8Array(5000)), join(tag),
      join('ID3', [4, 0, 0, 0x7f, 0x7f, 0x7f, 0x7f], sound), join(frame(), frame(), new Uint8Array(9000)),
      join([0xff, 0xfb, 0x90, 0x00], 'fake', new Uint8Array(9000)), join(sound, 'PK', new Uint8Array(200_000))
    ]) {
      expect(cleanMp3(bad)).toBeNull();
    }
  });

  it('is not something the media library accepts', async () => {
    await expect(saveUploadedMedia(new File([sound], 'a.mp3', { type: 'audio/mpeg' }))).rejects.toThrow('Unsupported');
    await expect(saveUploadedMedia(new File(['<html>'], 'a.mp3', { type: 'audio/mpeg' }), { song: true })).rejects.toThrow('does not match');
  });

  it('may be played on a guest page, also from the storage', () => {
    vi.stubEnv('SUPABASE_URL', 'https://abc.supabase.co/');
    const policy = proxy(new NextRequest('https://example.com/inv/abc')).headers.get('Content-Security-Policy');
    expect(policy).toContain("media-src 'self' https://abc.supabase.co;");
    vi.unstubAllEnvs();
  });
});

describe('a song asked for in parts', () => {
  const file = `${newPhotoName()}.mp3`;
  const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
  const open = (range?: string) =>
    GET(new Request('http://localhost', range ? { headers: { range } } : {}), { params: Promise.resolve({ file }) });

  beforeEach(() => {
    for (const name of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET']) vi.stubEnv(name, 'test');
    vi.spyOn(S3Client.prototype, 'send').mockImplementation(async () => ({ Body: { transformToWebStream: () => new Response(bytes).body } }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('answers the whole file, a part, or that the part does not exist', async () => {
    const all = await open();
    expect([all.status, all.headers.get('content-type'), all.headers.get('accept-ranges'), all.headers.get('x-content-type-options')])
      .toEqual([200, 'audio/mpeg', 'bytes', 'nosniff']);
    expect((await all.arrayBuffer()).byteLength).toBe(1000);
    for (const [range, start, end] of [['bytes=0-1', 0, 1], ['bytes=990-', 990, 999], ['bytes=-10', 990, 999], ['bytes=5-5000', 5, 999]] as const) {
      const part = await open(range);
      expect([part.status, part.headers.get('content-range'), part.headers.get('content-length')])
        .toEqual([206, `bytes ${start}-${end}/1000`, String(end - start + 1)]);
      expect(new Uint8Array(await part.arrayBuffer())).toEqual(bytes.slice(start, end + 1));
    }
    for (const range of ['bytes=1000-', 'bytes=-0']) {
      const none = await open(range);
      expect([none.status, none.headers.get('content-range')]).toEqual([416, 'bytes */1000']);
    }
    for (const range of ['bytes=9-2', 'bytes=0-1,5-6', 'items=0-1', 'bytes=-']) expect((await open(range)).status).toBe(200);
  });
});
