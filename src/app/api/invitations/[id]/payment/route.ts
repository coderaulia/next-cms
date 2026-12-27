import { NextResponse } from 'next/server';

import { getSettings } from '@/features/cms/contentStore';
import { noPayment, shownPayment } from '@/features/cms/payment';
import { openInvitation } from '@/features/invitations/access';

/** Where to pay for this invitation: for its customer once it is ordered, and for an admin. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const ordered = asked.admin || asked.invitation.status === 'waiting';
  return NextResponse.json({ payment: ordered ? shownPayment((await getSettings()).payment) : noPayment }, { headers: { 'Cache-Control': 'no-store' } });
}
