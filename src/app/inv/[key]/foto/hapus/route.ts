import { NextResponse } from 'next/server';

import { wordsFor } from '@/content/invitationPage';
import { albumErrors, deleteAlbumPhoto, guestAlbum } from '@/features/invitations/album';
import { guestRequest, refuseGuest } from '@/features/invitations/respond';

/** A guest takes back a photo of their own: JSON `{ id }`. */
export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const asked = await guestRequest(request, (await params).key, 'invitation-album', 30);
  if ('error' in asked) return asked.error;
  const { invitation, guest } = asked;
  const { language } = invitation.data;
  const id = (asked.body as { id?: unknown } | null)?.id;
  try {
    if (typeof id !== 'string' || !(await deleteAlbumPhoto(invitation.id, id, guest.id))) {
      return refuseGuest(albumErrors[language].missing, 404);
    }
    return NextResponse.json({ ok: true, left: (await guestAlbum(invitation, guest.id)).left });
  } catch (error) {
    console.error('[invitations] album photo could not be deleted:', error);
    return refuseGuest(wordsFor(language).errors.server, 502);
  }
}
