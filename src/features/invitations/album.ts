import { and, desc, eq, sql } from 'drizzle-orm';
import sharp from 'sharp';

import { albumPhotosPerGuest, type AlbumKind } from '@/config/invitation-options';
import { planOf } from '@/config/invitation-plans';
import { getDb } from '@/db/client';
import { invitationAlbumTable as album, invitationGuestsTable as guests, invitationsTable as invitations } from '@/db/schema';
import { nowIso } from '@/features/cms/storeShared';

import type { Album } from './page';
import { ensureExtraTables, removeFiles, storeFile } from './store';
import { withNewChoices, type AlbumPhoto, type Invitation } from './types';

/** What a guest reads when the album refuses something, in the invitation's language. */
export const albumErrors = {
  id: {
    off: 'Pengiriman foto tidak tersedia pada undangan ini.',
    full: 'Batas jumlah foto sudah tercapai.',
    picture: 'Berkas ini bukan foto JPG, PNG, atau WebP yang dapat dibuka.',
    big: 'Ukuran foto terlalu besar.',
    missing: 'Foto tidak ditemukan.'
  },
  en: {
    off: 'Photos cannot be sent on this invitation.',
    full: 'No more photos can be added.',
    picture: 'This file is not a JPG, PNG or WebP photo that can be opened.',
    big: 'The photo is too large.',
    missing: 'The photo was not found.'
  }
};

const longest = 4096;

/** By the first bytes, so that sharp never opens anything else (an SVG, for one, is not just a picture). */
const startsLikePhoto = (bytes: Buffer) =>
  bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
  bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
  (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP');

/**
 * A guest's photo drawn again as a JPEG, the right way up and without what the phone wrote in it (such as the place).
 * Nothing of the sent file is kept but the picture. Null when it is not a whole JPEG, PNG or WebP of a usable size.
 */
export async function albumJpeg(bytes: Buffer): Promise<Buffer | null> {
  if (!startsLikePhoto(bytes)) return null;
  try {
    const picture = sharp(bytes, { limitInputPixels: longest * longest, failOn: 'truncated' });
    const { format, width, height } = await picture.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format ?? '') || Math.max(width ?? 0, height ?? 0) > longest) return null;
    return await picture.rotate().flatten({ background: '#ffffff' }).jpeg({ quality: 85 }).toBuffer();
  } catch {
    return null;
  }
}

/** How many photos this guest can still send. */
export function albumLeft(invitation: Pick<Invitation, 'plan' | 'data'>, total: number, own: number) {
  if (!invitation.data.booth.on) return 0;
  return Math.max(0, Math.min(albumPhotosPerGuest - own, planOf(invitation.plan).album - total));
}

type Row = typeof album.$inferSelect;
type Entry = { row: Row; name: string };

const toPhoto = ({ row, name }: Entry): AlbumPhoto => ({
  id: row.id, url: row.url, name, kind: row.kind as AlbumKind, hidden: row.hidden, createdAt: new Date(row.createdAt).toISOString()
});

/** What one guest may see, from all photos of the invitation (newest first). */
export function albumView(invitation: Pick<Invitation, 'plan' | 'data'>, entries: Entry[], guestId: string): Album {
  const { on, shared } = invitation.data.booth;
  if (!on) return { photos: [], mine: [], left: 0 };
  const mine = entries.filter((entry) => entry.row.guestId === guestId).map(toPhoto);
  return {
    photos: shared ? entries.filter((entry) => !entry.row.hidden).slice(0, 60).map(toPhoto) : [],
    mine,
    left: albumLeft(invitation, entries.length, mine.length)
  };
}

async function entriesOf(invitationId: string): Promise<Entry[]> {
  await ensureExtraTables();
  return getDb()
    .select({ row: album, name: guests.name })
    .from(album)
    .innerJoin(guests, eq(guests.id, album.guestId))
    .where(eq(album.invitationId, invitationId))
    .orderBy(desc(album.createdAt), desc(album.id));
}

/** All of them, for the couple and the admin. */
export const listAlbum = async (invitationId: string): Promise<AlbumPhoto[]> => (await entriesOf(invitationId)).map(toPhoto);

export async function guestAlbum(invitation: Invitation, guestId: string): Promise<Album> {
  return albumView(invitation, invitation.data.booth.on ? await entriesOf(invitation.id) : [], guestId);
}

/** Saves a photo made by `albumJpeg`. Null when there is no room, or the album or the guest is gone. */
export async function addAlbumPhoto(invitationId: string, guestId: string, kind: AlbumKind, jpeg: Buffer) {
  await ensureExtraTables();
  const stored = await storeFile(new File([new Uint8Array(jpeg)], 'photo.jpg', { type: 'image/jpeg' }), 'jpg');
  let added: { photo: AlbumPhoto; left: number } | null = null;
  try {
    // The invitation is locked, so photos sent at the same moment are counted one at a time.
    added = await getDb().transaction(async (tx) => {
      const [found] = await tx.select({ plan: invitations.plan, data: invitations.data }).from(invitations).where(eq(invitations.id, invitationId)).for('update');
      const [guest] = await tx.select({ name: guests.name }).from(guests).where(and(eq(guests.id, guestId), eq(guests.invitationId, invitationId)));
      if (!found || !guest) return null;
      const invitation = { plan: planOf(found.plan).id, data: withNewChoices(found.data) };
      const [{ total, own }] = await tx
        .select({ total: sql<number>`count(*)::int`, own: sql<number>`count(*) filter (where ${album.guestId} = ${guestId})::int` })
        .from(album)
        .where(eq(album.invitationId, invitationId));
      if (!albumLeft(invitation, total, own)) return null;
      const [row] = await tx
        .insert(album)
        .values({
          id: crypto.randomUUID(), invitationId, guestId, kind, url: stored.url,
          storageKey: stored.storageKey, storageProvider: stored.storageProvider, createdAt: nowIso()
        })
        .returning();
      return { photo: toPhoto({ row, name: guest.name }), left: albumLeft(invitation, total + 1, own + 1) };
    });
  } finally {
    if (!added) await removeFiles([stored]);
  }
  return added;
}

const ofInvitation = (invitationId: string, photoId: string) => and(eq(album.id, photoId), eq(album.invitationId, invitationId));

/** With `guestId`, only that guest's own photo. */
export async function deleteAlbumPhoto(invitationId: string, photoId: string, guestId?: string) {
  await ensureExtraTables();
  const rows = await getDb()
    .delete(album)
    .where(and(ofInvitation(invitationId, photoId), guestId ? eq(album.guestId, guestId) : undefined))
    .returning({ storageKey: album.storageKey, storageProvider: album.storageProvider });
  await removeFiles(rows);
  return rows.length > 0;
}

export async function hideAlbumPhoto(invitationId: string, photoId: string, hidden: boolean) {
  await ensureExtraTables();
  const rows = await getDb().update(album).set({ hidden }).where(ofInvitation(invitationId, photoId)).returning({ id: album.id });
  return rows.length > 0;
}
