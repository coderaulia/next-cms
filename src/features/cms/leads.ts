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
