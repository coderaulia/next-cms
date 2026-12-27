import { productLinks } from '@/config/offers';

import { priceSection } from './proposal';
import type { Proposal } from './types';

/** Who the client sees as the sender: the site name and email from the settings. */
export type Sender = { name: string; email: string };

/**
 * Opens a proposal in Vanaila Studio, for the design and the PDF. The text travels after the "#" of the address,
 * which browsers never send to a server. Studio reads it in `src/modules/documents/documentHandoff.ts`:
 * change the two together.
 */
export function studioLink({ id, refNo, locale, data }: Pick<Proposal, 'id' | 'refNo' | 'locale' | 'data'>, sender: Sender) {
  const { title, clientName, date, summary, understanding, approach, deliverables, timeline, about } = data;
  const document = {
    v: 1,
    id,
    type: 'proposal',
    name: `${refNo} ${title}`,
    data: { locale, refNo, title, clientName, date, summary, understanding, approach, deliverables, timeline, about, investment: priceSection(data, locale), senderName: sender.name, senderEmail: sender.email }
  };
  const bytes = new TextEncoder().encode(JSON.stringify(document));
  const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
  return `${productLinks.studio}app/documents#import=${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
