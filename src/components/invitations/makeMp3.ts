/**
 * Makes an MP3 of any song this device can play (M4A, WAV, a large MP3), at the best quality that fits in `maxBytes`.
 * The work is done in a worker, so the page does not freeze.
 */
export async function makeMp3(file: File, maxBytes: number): Promise<File> {
  // Reads the song at 44100 Hz; nothing is played, so no tap is needed.
  const song = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await file.arrayBuffer());
  const kbps = [128, 112, 96, 80, 64].find((rate) => song.duration * rate * 125 < maxBytes * 0.98) ?? 64;
  // Only a recording longer than about 12 minutes is cut.
  const samples = Math.min(song.length, Math.floor(((maxBytes * 0.98) / (kbps * 125)) * 44100));
  const sides = Array.from({ length: Math.min(2, song.numberOfChannels) }, (_, side) => song.getChannelData(side).slice(0, samples));
  const worker = new Worker(new URL('./mp3.worker.ts', import.meta.url), { type: 'module' });
  try {
    const mp3 = await new Promise<Blob>((done, failed) => {
      worker.onmessage = (event: MessageEvent<Blob>) => done(event.data);
      worker.onerror = () => failed(new Error('mp3'));
      worker.postMessage({ sides, kbps }, sides.map((side) => side.buffer));
    });
    return new File([mp3], 'song.mp3', { type: 'audio/mpeg' });
  } finally {
    worker.terminate();
  }
}
