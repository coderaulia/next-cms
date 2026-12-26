import { NextResponse } from 'next/server';

import { readBody, refuse, whoIsAsking } from '@/features/invitations/access';
import { createInvitation, listInvitations } from '@/features/invitations/store';
import { picturesOf } from '@/features/invitations/types';
import { validateInvitation } from '@/features/invitations/validators';

export async function GET(request: Request) {
  const who = await whoIsAsking(request);
  if ('error' in who) return who.error;
  return NextResponse.json({ invitations: await listInvitations(who.customer?.id) });
}

export async function POST(request: Request) {
  const who = await whoIsAsking(request);
  if ('error' in who) return who.error;
  const read = await readBody(request);
  if ('error' in read) return read.error;
  const data = validateInvitation(read.body.data);
  if (!data || picturesOf(data).length) return refuse('fields', 400);
  const invitation = await createInvitation(data, who.customer?.id ?? null);
  return invitation ? NextResponse.json({ invitation }, { status: 201 }) : refuse('drafts', 409);
}
