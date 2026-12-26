import { exampleInvitation } from '@/features/invitations/example';
import { renderRenda } from '@/features/invitations/renda';
import { html } from '@/features/invitations/respond';

/** The example the public page links to. Answers are not kept. */
export function GET() {
  const guest = { key: 'contoh', name: 'Bapak Hendra & Keluarga', seats: 4, groupName: 'Keluarga', reply: null, coming: 0, wish: '', arrivedAt: null };
  return html(renderRenda({ data: exampleInvitation(), plan: 'signature' }, guest, [{ name: 'Sinta Maharani', text: 'Selamat menempuh hidup baru, Laras dan Bima.' }], 'closed'));
}
