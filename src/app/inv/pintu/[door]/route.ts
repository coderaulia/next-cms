import { renderDoor } from '@/features/invitations/door';
import { renderClosed } from '@/features/invitations/renda';
import { html } from '@/features/invitations/respond';
import { findDoor } from '@/features/invitations/store';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ door: string }> }) {
  const { door } = await params;
  const invitation = await findDoor(door);
  return invitation
    ? html(renderDoor(invitation.title, door))
    : html(renderClosed('Tautan tidak berlaku', 'Silakan minta tautan buku tamu yang baru.'), 404);
}
