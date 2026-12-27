// LAME in JavaScript (LGPL), unchanged and only in this file, which is loaded when a song has to be converted.
import { Mp3Encoder } from '@breezystack/lamejs';

const block = 1152;

self.onmessage = ({ data }: MessageEvent<{ sides: Float32Array[]; kbps: number }>) => {
  const { sides, kbps } = data;
  const encoder = new Mp3Encoder(sides.length, 44100, kbps);
  const parts: BlobPart[] = [];
  const keep = (bytes: ArrayLike<number>) => { if (bytes.length) parts.push(Uint8Array.from(bytes)); };
  for (let at = 0; at < sides[0].length; at += block) {
    const [left, right] = sides.map((side) => Int16Array.from(side.subarray(at, at + block), (value) => Math.max(-1, Math.min(1, value)) * 32767));
    keep(right ? encoder.encodeBuffer(left, right) : encoder.encodeBuffer(left));
  }
  keep(encoder.flush());
  self.postMessage(new Blob(parts, { type: 'audio/mpeg' }));
};
