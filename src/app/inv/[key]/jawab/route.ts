import { NextResponse } from 'next/server';

import { guestRequest } from '@/features/invitations/respond';
import { saveReply, takesReplies } from '@/features/invitations/store';
import { validateReply } from '@/features/invitations/validators';

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const asked = await guestRequest(request, (await params).key);
  if ('error' in asked) return asked.error;

  const reply = validateReply(asked.body);
  if (!reply) return NextResponse.json({ error: 'Jawaban belum lengkap. Silakan periksa kembali.' }, { status: 400 });
  if (reply.coming > asked.guest.seats) {
    return NextResponse.json({ error: `Undangan ini berlaku untuk ${asked.guest.seats} orang.` }, { status: 400 });
  }
  if (!takesReplies(asked.invitation.data)) {
    return NextResponse.json({ error: 'Batas waktu konfirmasi telah lewat.' }, { status: 409 });
  }
  const saved = await saveReply(asked.guest.id, reply);
  if (!saved) return NextResponse.json({ error: 'Jawaban tidak dapat diubah lagi.' }, { status: 409 });
  return NextResponse.json({ ok: true });
}
