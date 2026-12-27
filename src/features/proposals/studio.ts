import { productLinks } from '@/config/offers';
import { siteProfile } from '@/config/site-profile';

import { buildAgreement } from './agreement';
import { priceSection } from './proposal';
import type { Proposal, ProposalSettings } from './types';

/** Who the client sees as the sender: the site name and email from the settings. */
export type Sender = { name: string; email: string; address: string };

/**
 * Opens a proposal in Vanaila Studio, for the design and the PDF. The text travels after the "#" of the address,
 * which browsers never send to a server. Studio reads it in `src/modules/documents/documentHandoff.ts`:
 * change the two together.
 */
export function studioLink({ id, refNo, locale, data }: Pick<Proposal, 'id' | 'refNo' | 'locale' | 'data'>, sender: Sender) {
  const { title, clientName, date, summary, understanding, approach, deliverables, timeline, about } = data;
  return link(id, 'proposal', `${refNo} ${title}`, sender, { locale, refNo, title, clientName, date, summary, understanding, approach, deliverables, timeline, about, investment: priceSection(data, locale) });
}

/** The agreement gets its own draft in Studio, next to the proposal. The company signs with its legal name. */
export function agreementLink(proposal: Pick<Proposal, 'id' | 'refNo' | 'locale' | 'data'>, sender: Sender, texts: ProposalSettings['agreement'], today: string) {
  const { id, data } = proposal;
  const refNo = `${proposal.refNo}-A`;
  return link(`${id}-agreement`, 'agreement', `${refNo} ${data.title}`, { ...sender, name: siteProfile.organization.legalName }, {
    locale: 'id', refNo, title: data.title, clientName: data.clientName, date: today, ...buildAgreement(proposal, texts, sender, today)
  });
}

function link(id: string, type: string, name: string, sender: Sender, data: Record<string, string>) {
  const document = { v: 1, id, type, name, data: { ...data, senderName: sender.name, senderEmail: sender.email } };
  const bytes = new TextEncoder().encode(JSON.stringify(document));
  const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
  return `${productLinks.studio}app/documents#import=${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
