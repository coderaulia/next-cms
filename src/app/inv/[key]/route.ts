import { renderClosed } from '@/features/invitations/page';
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
  if (!isOnline(invitation)) {
    return invitation.status !== 'live'
      ? html(renderClosed('Undangan belum dibuka', 'Kedua mempelai masih menyiapkan undangan ini. Silakan kembali lagi nanti.', invitation.data.design), 404)
      : html(renderClosed('Terima kasih', 'Undangan ini telah berakhir. Terima kasih atas doa dan kehadiran Anda.', invitation.data.design), 410);
  }
  return html(renderInvitation(invitation, guest, await listWishes(invitation.id)));
}
