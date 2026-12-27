// @vitest-environment node
import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { albumPhotosPerGuest } from '@/config/invitation-options';
import { albumJpeg, albumLeft, albumView } from '@/features/invitations/album';
import { emptyInvitation } from '@/features/invitations/types';
import { proxy } from '@/proxy';

const picture = (width = 40, height = 20) => sharp({ create: { width, height, channels: 4, background: '#a3557780' } });
const invitation = (booth: { on: boolean; shared: boolean }, plan: 'mini' | 'essential' = 'essential') => ({ plan, data: { ...emptyInvitation, booth } });
const entry = (guestId: string, n: number, hidden = false) => ({
  name: `Tamu ${guestId}`,
  row: { id: `${guestId}${n}`, invitationId: 'i', guestId, url: `/media/invitations/${guestId}${n}.jpg`, storageKey: 'k', storageProvider: 'r2', kind: 'strip', hidden, createdAt: '2027-06-12 08:00:00+00' }
});

describe('a guest photo', () => {
  it('is drawn again as a JPEG, turned the right way and without what the phone wrote in it', async () => {
    const taken = await picture().jpeg().withMetadata({ orientation: 6 }).withExif({ IFD0: { Copyright: 'RUMAH' } }).toBuffer();
    const saved = (await albumJpeg(taken))!;
    const after = await sharp(saved).metadata();
    expect([after.format, after.width, after.height]).toEqual(['jpeg', 20, 40]);
    expect(after.exif).toBeUndefined();
    expect(saved.includes('RUMAH')).toBe(false);
    for (const other of [picture().png(), picture().webp()]) {
      expect((await sharp((await albumJpeg(await other.toBuffer()))!).metadata()).format).toBe('jpeg');
    }
  });

  it('keeps nothing glued to the end of a picture', async () => {
    const glued = Buffer.concat([await picture().png().toBuffer(), Buffer.from('<script>alert(1)</script>')]);
    expect((await albumJpeg(glued))!.includes('<script>')).toBe(false);
  });

  it('is refused when it is anything else, cut off or too large', async () => {
    const whole = await picture(200, 200).jpeg().toBuffer();
    for (const bad of [
      Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script/></svg>'),
      Buffer.from('MZ\x90\x00 a program'), Buffer.from('<!doctype html>'), Buffer.alloc(0),
      Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]), whole.subarray(0, whole.length / 2),
      await picture().gif().toBuffer(), await picture().tiff().toBuffer(), await picture(4097, 4).png().toBuffer()
    ]) {
      expect(await albumJpeg(bad)).toBeNull();
    }
  });
});

describe('the album', () => {
  const entries = [entry('a', 2), entry('b', 1, true), entry('a', 1)];

  it('shows a guest only their own photos, unless the couple shares the album', () => {
    const closed = albumView(invitation({ on: true, shared: false }), entries, 'a');
    expect([closed.photos, closed.mine.length, closed.left]).toEqual([[], 2, albumPhotosPerGuest - 2]);
    expect(JSON.stringify(closed)).not.toContain('Tamu b');
    const open = albumView(invitation({ on: true, shared: true }), entries, 'c');
    expect(open.photos.map((photo) => photo.id)).toEqual(['a2', 'a1']);
    expect(open.mine).toEqual([]);
    expect(Object.keys(open.photos[0]).sort()).toEqual(['createdAt', 'hidden', 'id', 'kind', 'name', 'url']);
    expect(albumView(invitation({ on: true, shared: true }), Array.from({ length: 90 }, (_, n) => entry('a', n)), 'c').photos).toHaveLength(60);
    expect(albumView(invitation({ on: false, shared: true }), entries, 'a')).toEqual({ photos: [], mine: [], left: 0 });
  });

  it('counts what a guest can still send', () => {
    const on = invitation({ on: true, shared: false });
    expect(albumLeft(on, 0, 0)).toBe(albumPhotosPerGuest);
    expect(albumLeft(on, 48, 1)).toBe(2);
    expect(albumLeft(on, 70, 0)).toBe(0); // a smaller package keeps the photos it has
    expect(albumLeft(on, 9, albumPhotosPerGuest + 1)).toBe(0);
    expect(albumLeft(invitation({ on: true, shared: false }, 'mini'), 0, 0)).toBe(0);
    expect(albumLeft(invitation({ on: false, shared: false }), 0, 0)).toBe(0);
  });

  it('lets guest pages use the camera', () => {
    const header = (path: string) => proxy(new NextRequest(`https://example.com${path}`)).headers.get('Permissions-Policy');
    expect(header('/inv/abc')).toContain('camera=(self), microphone=()');
    // These two show an invitation, with its photobooth, in a frame.
    expect(header('/my-invitations')).toContain('camera=(self)');
    expect(header('/id/wedding-invitations')).toContain('camera=(self)');
    expect(header('/id/contact')).toContain('camera=()');
  });
});
