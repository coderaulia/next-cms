import { eq, inArray, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { invitationSongsTable as songs, invitationsTable as invitations } from '@/db/schema';
import { nowIso } from '@/features/cms/storeShared';

import { ensureExtraTables, removeFiles, storeFile } from './store';

// kbit/s of MPEG layer III, by the index in the frame header
const rates1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const rates2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
// Hz, by the version bits: 2.5, (none), 2, 1
const samples = [[11025, 12000, 8000], [], [22050, 24000, 16000], [44100, 48000, 32000]];

/** The length of the layer III frame that starts here, or null when no frame does. */
function frameAt(bytes: Uint8Array, at: number) {
  if (at + 4 > bytes.length || bytes[at] !== 0xff || (bytes[at + 1] & 0xe0) !== 0xe0) return null;
  const version = (bytes[at + 1] >> 3) & 3;
  const layer = (bytes[at + 1] >> 1) & 3;
  const bitrate = (version === 3 ? rates1 : rates2)[bytes[at + 2] >> 4];
  const sample = samples[version][(bytes[at + 2] >> 2) & 3];
  if (layer !== 1 || !bitrate || !sample) return null;
  const length = Math.floor(((version === 3 ? 144 : 72) * bitrate * 1000) / sample) + ((bytes[at + 2] >> 1) & 1);
  return { length, kind: `${version}:${sample}` };
}

/**
 * Only the sound of an MP3: the run of frames that follow each other from the start (after the ID3 tag). Tags, cover
 * pictures and anything glued to the end are left out, so nothing else hides in the file. Null when it is not an MP3.
 */
export function cleanMp3(bytes: Uint8Array): Uint8Array<ArrayBuffer> | null {
  let start = 0;
  while (start + 10 <= bytes.length && bytes[start] === 0x49 && bytes[start + 1] === 0x44 && bytes[start + 2] === 0x33) {
    const size = bytes.subarray(start + 6, start + 10).reduce((total, byte) => total * 128 + (byte & 0x7f), 0);
    start += 10 + size + (bytes[start + 5] & 0x10 ? 10 : 0);
  }
  while (bytes[start] === 0) start++;
  const first = frameAt(bytes, start);
  let end = start;
  let frames = 0;
  for (let frame = first; frame && frame.kind === first!.kind && end + frame.length <= bytes.length; frame = frameAt(bytes, end)) {
    end += frame.length;
    frames++;
  }
  // A few hundred bytes of tags may follow; much more means the file is broken or is something else.
  if (frames < 20 || bytes.length - end > 128 * 1024) return null;
  return new Uint8Array(bytes.subarray(start, end));
}

/** Uploads above the one in use, to try other songs before the unused ones are deleted. */
const spareSongs = 3;

export async function listSongs(invitationId: string) {
  await ensureExtraTables();
  return getDb().select().from(songs).where(eq(songs.invitationId, invitationId));
}

/** Deletes the songs that were replaced, and others not used. A new one may not be saved in the texts yet. */
export async function cleanSongs(invitationId: string, used: string, olderThanMs = 15 * 60_000) {
  const all = await listSongs(invitationId);
  const inUse = all.find((song) => song.url === used);
  const old = all.filter((song) => {
    const made = new Date(song.createdAt).getTime();
    return song !== inUse && (Date.now() - made >= olderThanMs || (inUse && made < new Date(inUse.createdAt).getTime()));
  });
  if (!old.length) return;
  await getDb().delete(songs).where(inArray(songs.id, old.map((song) => song.id)));
  await removeFiles(old);
}

/** `confirmedBy` said they may use this song. Returns its address, or null when there are too many uploads. */
export async function addSong(invitationId: string, used: string, mp3: Uint8Array<ArrayBuffer>, confirmedBy: string) {
  if ((await listSongs(invitationId)).length > spareSongs) {
    await cleanSongs(invitationId, used, 120_000);
    if ((await listSongs(invitationId)).length > spareSongs) return null;
  }
  const stored = await storeFile(new File([mp3], 'song.mp3', { type: 'audio/mpeg' }), 'mp3', true);
  let added = false;
  try {
    added = await getDb().transaction(async (tx) => {
      const [found] = await tx.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, invitationId)).for('update');
      if (!found) return false;
      const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(songs).where(eq(songs.invitationId, invitationId));
      if (count > spareSongs) return false;
      await tx.insert(songs).values({
        id: crypto.randomUUID(), invitationId, url: stored.url, confirmedBy,
        storageKey: stored.storageKey, storageProvider: stored.storageProvider, createdAt: nowIso()
      });
      return true;
    });
  } finally {
    if (!added) await removeFiles([stored]);
  }
  return added ? stored.url : null;
}
