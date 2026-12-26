import { NextResponse } from 'next/server';

import { openInvitation, readBody, refuse } from '@/features/invitations/access';
import { addGuests } from '@/features/invitations/store';
import { validateGuests } from '@/features/invitations/validators';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const read = await readBody(request, 400 * 1024);
  if ('error' in read) return read.error;
  const list = validateGuests(read.body.guests);
  if (!list) return refuse('fields', 400);
  const guests = await addGuests(asked.invitation.id, list);
  return guests ? NextResponse.json({ guests }, { status: 201 }) : refuse('guests', 409);
}
