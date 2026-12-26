import { NextResponse } from 'next/server';

import { enterGuest, findDoor, findDoorGuest, listDoorGuests, undoEntry } from '@/features/invitations/store';
import { maxSeats } from '@/features/invitations/types';
import { assertTrustedMutationRequest, readJsonWithLimit } from '@/services/requestSecurity';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ door: string }> };
const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });
const unknownDoor = () => refuse('Tautan buku tamu ini tidak berlaku lagi.', 404);

export async function GET(_request: Request, { params }: Context) {
  const invitation = await findDoor((await params).door);
  if (!invitation) return unknownDoor();
  return NextResponse.json({ guests: await listDoorGuests(invitation.id) });
}

export async function POST(request: Request, { params }: Context) {
  const blocked = assertTrustedMutationRequest(request);
  if (blocked) return blocked;
  const invitation = await findDoor((await params).door);
  if (!invitation) return unknownDoor();
  const body = await readJsonWithLimit(request, 2 * 1024);
  if (!body.ok) return body.response;
  const { action, key, id, count } = (body.value ?? {}) as Record<string, unknown>;

  if (action === 'cari' && typeof key === 'string') {
    const guest = await findDoorGuest(invitation.id, key);
    return guest ? NextResponse.json({ guest }) : refuse('Kode ini bukan dari undangan pernikahan ini.', 404);
  }
  if (action === 'masuk' && typeof id === 'string' && Number.isInteger(count) && Number(count) >= 1 && Number(count) <= maxSeats) {
    const result = await enterGuest(invitation.id, id, Number(count));
    return result ? NextResponse.json(result) : refuse('Tamu tidak ditemukan.', 404);
  }
  if (action === 'batal' && typeof id === 'string') {
    const guest = await undoEntry(invitation.id, id);
    return guest ? NextResponse.json({ guest }) : refuse('Tamu ini belum tercatat masuk.', 409);
  }
  return refuse('Permintaan tidak dikenali.', 400);
}
