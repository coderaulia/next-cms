import { NextResponse } from 'next/server';

import { getSettings } from '@/features/cms/contentStore';
import { noPayment, shownPayment } from '@/features/cms/payment';
import { openInvitation } from '@/features/invitations/access';
import { paymentDigits } from '@/features/invitations/store';

/** Where to pay for this invitation, and the digits on top of its price: for its customer once it is ordered, and for an admin. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const ordered = asked.admin || asked.invitation.status === 'waiting';
  return NextResponse.json({
    payment: ordered ? shownPayment((await getSettings()).payment) : noPayment,
    digits: ordered ? await paymentDigits(asked.invitation) : 0
  }, { headers: { 'Cache-Control': 'no-store' } });
}
