import type { ContactSubmissionStatus, ServiceDetailPageId } from './types';

/** How far a lead is. A proposal moves its lead along by itself; every status can also be set by hand. */
export const leadStatuses: Record<ContactSubmissionStatus, string> = {
  new: 'New',
  in_review: 'In review',
  proposal_sent: 'Proposal sent',
  won: 'Won',
  lost: 'Lost',
  closed: 'Closed'
};

/** What people choose in the contact form, with the service page (and plan) a proposal for it starts from. */
export const serviceCategories: Record<string, { service: ServiceDetailPageId; plan?: string } | null> = {
  'Website Development': { service: 'service-website-development' },
  'High-Conversion Landing Page': { service: 'service-website-development', plan: 'plan-landing' },
  'Online Shop / E-Commerce': { service: 'service-secure-online-shops' },
  'Custom Web App Development': { service: 'service-custom-business-tools' },
  'AI for Business': { service: 'service-ai-for-business' },
  'Marketing Videos': { service: 'service-marketing-videos' },
  'Mobile App Development (React Native)': { service: 'service-mobile-business-app' },
  'Professional Business Email': { service: 'service-official-business-email' },
  'Partnership / Referral': null
};

/** The first service of a lead that we can make a proposal for. */
export const serviceOfLead = (category: string) =>
  category.split(',').map((name) => serviceCategories[name.trim()]).find(Boolean) ?? null;

/** "0812-3456 7890" and "+62 812…" become 62812…, as WhatsApp links need. Empty when it is not a phone number. */
export function phoneDigits(input: string) {
  const abroad = /^\s*(\+|00)/.test(input);
  const typed = input.replace(/\D/g, '').replace(/^00/, '');
  const digits = abroad ? typed : typed.replace(/^0/, '62').replace(/^8/, '628');
  return digits.length >= 9 && digits.length <= 15 ? digits : '';
}

export type MessageLanguage = 'id' | 'en';

export const messageLanguage = (phone: string): MessageLanguage => (phone.startsWith('62') ? 'id' : 'en');

/** The first WhatsApp message to a lead. It promises nothing and does not guess Pak or Bu. */
export function firstMessage(name: string, service: string, language: MessageLanguage) {
  const who = name.trim();
  const what = service.trim();
  return language === 'id'
    ? `Halo ${who}, kami dari Vanaila. Terima kasih sudah menghubungi kami${what ? ` soal ${what}` : ''}. Apakah Anda ada waktu untuk membahasnya?`
    : `Hello ${who}, this is Vanaila. Thank you for contacting us${what ? ` about ${what}` : ''}. Do you have a moment to talk about it?`;
}

export const whatsappLink = (phone: string, name: string, service: string, language: MessageLanguage) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(firstMessage(name, service, language))}`;

const day = 24 * 60 * 60 * 1000;
const open: ContactSubmissionStatus[] = ['new', 'in_review', 'proposal_sent'];

/** Still open, and nobody wrote or called in the last three days. */
export const needsFollowUp = (lead: { status: ContactSubmissionStatus; contactedAt: string | null }, now = Date.now()) =>
  open.includes(lead.status) && (!lead.contactedAt || now - Date.parse(lead.contactedAt) > 3 * day);

export function lastContacted(contactedAt: string | null, now = Date.now()) {
  if (!contactedAt) return 'Not contacted yet';
  const passed = now - Date.parse(contactedAt);
  if (passed < 60 * 60 * 1000) return 'Last contacted just now';
  const [count, unit] = passed < day ? [Math.floor(passed / (60 * 60 * 1000)), 'hour'] : [Math.floor(passed / day), 'day'];
  return `Last contacted ${count} ${unit}${count === 1 ? '' : 's'} ago`;
}
