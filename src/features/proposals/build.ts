import { localizeServicePage } from '@/content/localizeServicePage';
import { isServiceDetailPageId, serviceDetailPageIds, getServiceLabel } from '@/features/cms/servicePages';
import type { ContactSubmission, LandingPage, ServiceDetailPageId } from '@/features/cms/types';

import { readPrice, splitFor } from './proposal';
import type { PlanOption, ProposalData, ProposalLocale, ProposalSettings, ServiceOption } from './types';

// Makes a first version of a proposal from the plan in the CMS, our own words and what the lead wrote.

/** Fewer than the terms allow, because the service page says so. */
const publishedRevisions: Partial<Record<ServiceDetailPageId, number>> = { 'service-marketing-videos': 1 };

type ServicePage = LandingPage & { id: ServiceDetailPageId };
const isServicePage = (page: LandingPage): page is ServicePage => isServiceDetailPageId(page.id);

export function plansOf(page: ServicePage, locale: ProposalLocale): PlanOption[] {
  return localizeServicePage(page, locale).page.sections
    .filter(({ id }) => id.startsWith('plan-'))
    .map(({ id, heading, mediaAlt }) => ({ id, name: heading, priceText: /\d/.test(mediaAlt) ? mediaAlt : '' }));
}

export const serviceOptions = (pages: LandingPage[]): ServiceOption[] =>
  serviceDetailPageIds.flatMap((id) => {
    const page = pages.filter(isServicePage).find((item) => item.id === id);
    return page ? [{ id, label: getServiceLabel(id), plans: { id: plansOf(page, 'id'), en: plansOf(page, 'en') } }] : [];
  });

const labels = {
  id: { included: 'Termasuk dalam paket {plan}:', excluded: 'Tidak termasuk:', needs: 'Yang kami perlukan dari Anda:', wrote: 'Anda menulis kepada kami:', understood: '[Tulis kebutuhan klien dengan kata-kata Anda sendiri: apa masalahnya sekarang, dan apa yang berubah setelah proyek ini.]', client: '[nama klien]' },
  en: { included: 'Included in the {plan} plan:', excluded: 'Not included:', needs: 'What we need from you:', wrote: 'You wrote to us:', understood: '[Describe the client’s need in your own words: what goes wrong now, and what changes after this project.]', client: '[client name]' }
};

const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const list = (text: string) => lines(text).map((line) => `- ${line}`).join('\n');
/** The client's own words. Square brackets would look like something we still have to fill in. */
const quote = (text: string) => lines(text.replaceAll('[', '(').replaceAll(']', ')')).map((line) => `> ${line}`).join('\n>\n');

export function buildProposal({ page, plan: planId, locale, lead, settings, today }: {
  page: ServicePage;
  plan: string;
  locale: ProposalLocale;
  lead: Pick<ContactSubmission, 'name' | 'company' | 'projectOverview'> | null;
  settings: ProposalSettings;
  today: string;
}): ProposalData | null {
  const sections = localizeServicePage(page, locale).page.sections;
  const plan = sections.find(({ id }) => id === planId);
  const original = page.sections.find(({ id }) => id === planId);
  if (!plan || !original) return null;

  const t = labels[locale];
  const words = settings.templates[page.id][locale];
  const client = lead ? lead.company || lead.name : t.client;
  const fill = (text: string) => text.replaceAll('{client}', () => client).replaceAll('{plan}', () => plan.heading);

  // Read from the CMS text: the Indonesian one is rounded for people ("Rp3,5 juta"), the English one is in dollars.
  const read = readPrice(locale === 'id' ? original.mediaAlt.split('/')[0] : plan.mediaAlt);
  const { price, currency } = read ?? { price: 0, currency: locale === 'id' ? ('IDR' as const) : ('USD' as const) };
  const monthly = readPrice(original.mediaAlt)?.monthly ?? false;
  const { rules } = settings;

  return {
    title: fill(words.title),
    clientName: lead ? [lead.name, lead.company].filter(Boolean).join(', ') : '',
    date: today,
    summary: fill(words.summary),
    understanding: [lead?.projectOverview ? `${t.wrote}\n\n${quote(lead.projectOverview)}` : '', t.understood].filter(Boolean).join('\n\n'),
    approach: sections
      .filter(({ id }) => /^lifecycle-\d+$/.test(id))
      .map(({ heading, body }, index) => `${index + 1}. **${heading}.** ${body}`)
      .join('\n'),
    deliverables: `${fill(t.included)}\n\n${list(plan.body)}\n\n${t.excluded}\n\n${list(fill(words.excluded))}`,
    timeline: `${fill(words.timeline)}\n\n${t.needs}\n\n${list(fill(words.needs))}`,
    about: settings.about[locale],
    price,
    currency,
    tax: rules.tax,
    monthly,
    split: splitFor(price, currency, monthly, rules),
    revisions: Math.min(rules.revisions, publishedRevisions[page.id] ?? rules.revisions),
    fixDays: rules.fixDays,
    validDays: rules.validDays,
    extra: ''
  };
}
