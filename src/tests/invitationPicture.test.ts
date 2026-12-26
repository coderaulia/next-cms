// @vitest-environment node
import sharp from 'sharp';
import { expect, it } from 'vitest';

import { isPicture } from '@/features/invitations/picture';

const draw = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: '#a35' } });
const file = (bytes: Uint8Array, type = 'image/jpeg') => new File([new Uint8Array(bytes)], 'x', { type });

it('accepts photos that open', async () => {
  expect(await isPicture(file(await draw(800, 600).jpeg().toBuffer()))).toBe(true);
  expect(await isPicture(file(await draw(800, 600).png().toBuffer(), 'image/png'))).toBe(true);
  expect(await isPicture(file(await draw(800, 600).webp().toBuffer(), 'image/webp'))).toBe(true);
});

it('refuses files that only look like photos', async () => {
  const jpeg = await draw(800, 600).jpeg().toBuffer();
  const start = [0xff, 0xd8, 0xff, 0xe0];
  expect(await isPicture(file(new Uint8Array([...start, ...new Uint8Array(2000)])))).toBe(false);
  expect(await isPicture(file(new Uint8Array([...start, ...Buffer.from('<script>alert(1)</script>')])))).toBe(false);
  expect(await isPicture(file(jpeg.subarray(0, jpeg.length / 2)))).toBe(false);
  expect(await isPicture(file(jpeg, 'image/png'))).toBe(false);
  expect(await isPicture(file(await draw(9000, 10).jpeg().toBuffer()))).toBe(false);
});
