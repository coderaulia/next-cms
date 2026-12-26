import { renderClosed, renderRenda } from '@/features/invitations/renda';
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
      ? html(renderClosed('Undangan belum dibuka', 'Kedua mempelai masih menyiapkan undangan ini. Silakan kembali lagi nanti.'), 404)
      : html(renderClosed('Terima kasih', 'Undangan ini telah berakhir. Terima kasih atas doa dan kehadiran Anda.'), 410);
  }
  return html(renderRenda(invitation, guest, await listWishes(invitation.id)));
}
