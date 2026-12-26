import { NextResponse } from 'next/server';

import { openInvitation, readBody, refuse } from '@/features/invitations/access';
import { deleteGuest, updateGuest } from '@/features/invitations/store';
import { validateGuest } from '@/features/invitations/validators';

type Context = { params: Promise<{ id: string; guestId: string }> };

/** Takes any of `guest`, `wishHidden`, `sent` and `newKey` (a new link; the old one stops working). */
export async function PUT(request: Request, { params }: Context) {
  const { id, guestId } = await params;
  const asked = await openInvitation(request, id);
  if ('error' in asked) return asked.error;
  const read = await readBody(request, 4 * 1024);
  if ('error' in read) return read.error;
  const { body } = read;
  const guest = body.guest === undefined ? undefined : validateGuest(body.guest);
  const wishHidden = typeof body.wishHidden === 'boolean' ? body.wishHidden : undefined;
  const sent = typeof body.sent === 'boolean' ? body.sent : undefined;
  const newKey = body.newKey === true;
  if (guest === null || (!guest && wishHidden === undefined && sent === undefined && !newKey)) return refuse('fields', 400);
  const saved = await updateGuest(asked.invitation.id, guestId, { guest, wishHidden, sent, newKey });
  return saved ? NextResponse.json({ guest: saved }) : refuse('missing', 404);
}

export async function DELETE(request: Request, { params }: Context) {
  const { id, guestId } = await params;
  const asked = await openInvitation(request, id);
  if ('error' in asked) return asked.error;
  return (await deleteGuest(asked.invitation.id, guestId)) ? NextResponse.json({ ok: true }) : refuse('missing', 404);
}
