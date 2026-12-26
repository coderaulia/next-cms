import { NextResponse } from 'next/server';

import { openInvitation, refuse } from '@/features/invitations/access';
import { updateInvitation } from '@/features/invitations/store';
import { invitationProblems } from '@/features/invitations/validators';

/** The customer is done and wants to pay. Guests still cannot open anything: an admin publishes after the payment. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const { invitation } = asked;
  if (invitation.status !== 'draft') return NextResponse.json({ invitation });
  if (invitationProblems(invitation.data).length) return refuse('incomplete', 409);
  return NextResponse.json({ invitation: await updateInvitation(invitation.id, { status: 'waiting' }) });
}
