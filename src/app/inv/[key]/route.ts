import { wordsFor } from '@/content/invitationPage';
import { guestAlbum } from '@/features/invitations/album';
import { noAlbum, renderClosed } from '@/features/invitations/page';
import { renderInvitation } from '@/features/invitations/render';
import { html } from '@/features/invitations/respond';
import { findGuest, isOnline, listWishes } from '@/features/invitations/store';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const found = await findGuest((await params).key);
  if (!found) {
    return html(
      renderClosed(
        'Tautan tidak berlaku',
        'Alamat undangan ini tidak lengkap atau telah diubah. Silakan minta tautan yang benar kepada kedua mempelai.'
      ),
      404
    );
  }
  const { invitation, guest } = found;
  const { language } = invitation.data;
  const look = { design: invitation.data.design, fonts: invitation.data.fonts, language };
  const w = wordsFor(language);
  if (!isOnline(invitation)) {
    return invitation.status !== 'live'
      ? html(renderClosed(w.notOpen[0], w.notOpen[1], look), 404)
      : html(renderClosed(w.ended[0], w.ended[1], look), 410);
  }
  // The invitation is shown also when the album cannot be read.
  const album = await guestAlbum(invitation, guest.id).catch((error) => {
    console.error('[invitations] album could not be read:', error);
    return noAlbum;
  });
  return html(renderInvitation(invitation, guest, await listWishes(invitation.id), null, album));
}
