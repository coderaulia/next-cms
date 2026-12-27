import { wordsFor } from '@/content/invitationPage';
import { openInvitation, readBody, refuse } from '@/features/invitations/access';
import { renderInvitation } from '@/features/invitations/render';
import { html } from '@/features/invitations/respond';
import { listWishes } from '@/features/invitations/store';
import { picturesOf } from '@/features/invitations/types';
import { validateInvitation } from '@/features/invitations/validators';

/** Draws what is on the form right now, also before it is saved, as a made-up guest would see it. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const read = await readBody(request);
  if ('error' in read) return read.error;
  const data = validateInvitation(read.body.data);
  if (!data || picturesOf(data).length > 100) return refuse('fields', 400);
  const guest = { key: 'contoh', name: wordsFor(data.language).guestName, seats: 2, groupName: '', reply: null, coming: 0, wish: '', arrivedAt: null };
  const { invitation } = asked;
  return html(renderInvitation({ data, plan: invitation.plan }, guest, await listWishes(invitation.id), read.body.open === true ? 'open' : 'closed'));
}
