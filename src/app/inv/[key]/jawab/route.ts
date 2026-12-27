import { NextResponse } from 'next/server';

import { wordsFor } from '@/content/invitationPage';
import { guestRequest } from '@/features/invitations/respond';
import { saveReply, takesReplies } from '@/features/invitations/store';
import { validateReply } from '@/features/invitations/validators';

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const asked = await guestRequest(request, (await params).key);
  if ('error' in asked) return asked.error;

  const w = wordsFor(asked.invitation.data.language);
  const reply = validateReply(asked.body);
  if (!reply) return NextResponse.json({ error: w.errors.incomplete }, { status: 400 });
  if (reply.coming > asked.guest.seats) {
    return NextResponse.json({ error: w.reply.seats(asked.guest.seats) }, { status: 400 });
  }
  if (!takesReplies(asked.invitation.data)) {
    return NextResponse.json({ error: w.errors.late }, { status: 409 });
  }
  const saved = await saveReply(asked.guest.id, reply);
  if (!saved) return NextResponse.json({ error: w.errors.fixed }, { status: 409 });
  return NextResponse.json({ ok: true });
}
