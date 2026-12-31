import { and, eq } from 'drizzle-orm';
import { after, NextResponse } from 'next/server';

import { planOf, rupiah } from '@/config/invitation-plans';
import { getDb } from '@/db/client';
import { invitationsTable } from '@/db/schema';
import { alertAdmins } from '@/features/alerts/alerts';
import { openInvitation, refuse } from '@/features/invitations/access';
import { getInvitation, paymentDigits, updateInvitation } from '@/features/invitations/store';
import { orderCode } from '@/features/invitations/types';
import { invitationProblems } from '@/features/invitations/validators';

/** The customer is done and wants to pay. Guests still cannot open anything: an admin publishes after the payment. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const { invitation } = asked;
  if (invitation.status !== 'draft') return NextResponse.json({ invitation });
  if (invitationProblems(invitation.data).length) return refuse('incomplete', 409);
  // In one statement, so that of two requests at once only one places the order and alerts.
  const [first] = await getDb()
    .update(invitationsTable)
    .set({ status: 'waiting' })
    .where(and(eq(invitationsTable.id, invitation.id), eq(invitationsTable.status, 'draft')))
    .returning({ id: invitationsTable.id });
  const ordered = first ? await updateInvitation(invitation.id, { status: 'waiting' }) : await getInvitation(invitation.id);
  if (!ordered) return refuse('missing', 404);
  const digits = await paymentDigits(ordered);
  if (first) {
    const plan = planOf(ordered.plan);
    after(() =>
      alertAdmins({
        title: 'New invitation order',
        message: `${ordered.title}, ${plan.name}, ${rupiah(plan.price + digits)}, order ${orderCode(ordered.id)}`,
        entityType: 'invitation',
        entityId: ordered.id
      })
    );
  }
  return NextResponse.json({ invitation: ordered });
}
