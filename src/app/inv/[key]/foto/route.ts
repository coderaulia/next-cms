import { NextResponse } from 'next/server';

import { albumKinds, albumPhotoMb } from '@/config/invitation-options';
import { planOf } from '@/config/invitation-plans';
import { wordsFor } from '@/content/invitationPage';
import { addAlbumPhoto, albumErrors, albumJpeg, guestAlbum } from '@/features/invitations/album';
import { guestAccess, refuseGuest } from '@/features/invitations/respond';
import { readFormWithLimit } from '@/services/requestSecurity';

/** A guest sends a photo from the photobooth: multipart `file` and `kind`. */
export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const asked = await guestAccess(request, (await params).key, 'invitation-album', 30);
  if ('error' in asked) return asked.error;
  const { invitation, guest } = asked;
  const { language } = invitation.data;
  const says = albumErrors[language];
  const w = wordsFor(language);
  if (!invitation.data.booth.on || !planOf(invitation.plan).album) return refuseGuest(says.off, 409);

  const maxBytes = albumPhotoMb * 1024 * 1024;
  const form = await readFormWithLimit(request, maxBytes + 10_000);
  if (!form) return refuseGuest(says.big, 413);
  const kind = albumKinds.find((item) => item === form.get('kind'));
  const file = form.get('file');
  if (!kind) return refuseGuest(w.errors.incomplete, 400);
  if (!(file instanceof File)) return refuseGuest(says.picture, 415);
  if (file.size > maxBytes) return refuseGuest(says.big, 413);

  try {
    // Looked at before the work of opening the picture, and counted again when it is saved.
    if (!(await guestAlbum(invitation, guest.id)).left) return refuseGuest(says.full, 409);
    const jpeg = await albumJpeg(Buffer.from(await file.arrayBuffer()));
    if (!jpeg) return refuseGuest(says.picture, 415);
    const added = await addAlbumPhoto(invitation.id, guest.id, kind, jpeg);
    return added ? NextResponse.json(added, { status: 201 }) : refuseGuest(says.full, 409);
  } catch (error) {
    console.error('[invitations] album upload failed:', error);
    return refuseGuest(w.errors.server, 502);
  }
}
