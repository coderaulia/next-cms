import { NextResponse } from 'next/server';

import { planOf } from '@/config/invitation-plans';
import { assertAdminPermission } from '@/features/cms/adminAuth';
import { openInvitation, readBody, refuse } from '@/features/invitations/access';
import { deleteAlbumPhoto, hideAlbumPhoto, listAlbum } from '@/features/invitations/album';

type Context = { params: Promise<{ id: string }> };

/** The photos guests sent, for the couple and the admin. */
export async function GET(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const { id, plan } = asked.invitation;
  return NextResponse.json({ photos: await listAlbum(id), limit: planOf(plan).album });
}

/** `{ photoId, hidden }` */
export async function PUT(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const read = await readBody(request, 1024);
  if ('error' in read) return read.error;
  const { photoId, hidden } = read.body;
  if (typeof photoId !== 'string' || typeof hidden !== 'boolean') return refuse('fields', 400);
  return (await hideAlbumPhoto(asked.invitation.id, photoId, hidden)) ? NextResponse.json({ ok: true }) : refuse('missing', 404);
}

/** `{ photoId }` */
export async function DELETE(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  if (asked.admin) {
    const auth = await assertAdminPermission(request, 'content:delete');
    if ('error' in auth) return auth.error;
  }
  const read = await readBody(request, 1024);
  if ('error' in read) return read.error;
  const { photoId } = read.body;
  if (typeof photoId !== 'string') return refuse('fields', 400);
  return (await deleteAlbumPhoto(asked.invitation.id, photoId)) ? NextResponse.json({ ok: true }) : refuse('missing', 404);
}
