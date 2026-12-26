import { NextResponse } from 'next/server';

import { planOf } from '@/config/invitation-plans';
import { openInvitation, refuse } from '@/features/invitations/access';
import { isPicture } from '@/features/invitations/picture';
import { addPhoto } from '@/features/invitations/store';
import { readFormWithLimit } from '@/services/requestSecurity';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const maxBytes = planOf(asked.invitation.plan).photoMb * 1024 * 1024;
  const form = await readFormWithLimit(request, maxBytes + 10_000);
  if (!form) return refuse('big', 413);
  const file = form.get('file');
  if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return refuse('picture', 415);
  if (file.size > maxBytes) return refuse('big', 413);
  if (!(await isPicture(file))) return refuse('picture', 415);
  try {
    const url = await addPhoto(asked.invitation, file);
    return url ? NextResponse.json({ url }, { status: 201 }) : refuse('photos', 409);
  } catch (error) {
    if (error instanceof Error && /declared type|file size/.test(error.message)) return refuse('picture', 415);
    console.error('[invitations] photo upload failed:', error);
    return refuse('upload', 502);
  }
}
