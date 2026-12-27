import { NextResponse } from 'next/server';

import { songMb } from '@/config/invitation-options';
import { assertAdminPermission } from '@/features/cms/adminAuth';
import { openInvitation, refuse } from '@/features/invitations/access';
import { addSong, cleanMp3 } from '@/features/invitations/song';
import { readFormWithLimit } from '@/services/requestSecurity';

/** The couple's own song: multipart `file` (MP3) and `allowed` = yes, their word that they may use it. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  let who = asked.customer?.id;
  if (asked.admin) {
    const auth = await assertAdminPermission(request, 'content:edit');
    if ('error' in auth) return auth.error;
    who = `admin:${auth.session.user.id}`;
  }
  const maxBytes = songMb * 1024 * 1024;
  const form = await readFormWithLimit(request, maxBytes + 10_000);
  if (!form) return refuse('songSize', 413);
  if (form.get('allowed') !== 'yes') return refuse('allowed', 400);
  const file = form.get('file');
  if (!(file instanceof File)) return refuse('song', 415);
  if (file.size > maxBytes) return refuse('songSize', 413);
  const mp3 = cleanMp3(new Uint8Array(await file.arrayBuffer()));
  if (!mp3) return refuse('song', 415);
  try {
    const url = await addSong(asked.invitation.id, asked.invitation.data.music.url, mp3, who!);
    return url ? NextResponse.json({ url }, { status: 201 }) : refuse('slow', 429);
  } catch (error) {
    console.error('[invitations] song upload failed:', error);
    return refuse('upload', 502);
  }
}
