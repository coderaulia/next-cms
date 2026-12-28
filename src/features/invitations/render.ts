import type { InvitationDesign } from '@/config/invitation-designs';

import { renderMelati } from './designs/melati';
import { renderMawar, renderMutiara, renderRenda, renderZamrud } from './designs/renda';
import { renderTemu } from './designs/temu';
import { renderTruntum } from './designs/truntum';
import type { Design } from './page';

const designs: Record<InvitationDesign, Design> = { renda: renderRenda, melati: renderMelati, truntum: renderTruntum, temu: renderTemu, mawar: renderMawar, mutiara: renderMutiara, zamrud: renderZamrud };

/** Draws an invitation in the design the couple chose. */
export const renderInvitation: Design = (invitation, guest, wishes, preview = null, album) => designs[invitation.data.design](invitation, guest, wishes, preview, album);
