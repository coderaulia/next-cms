import { siteProfile } from '@/config/site-profile';

import { paymentTerms, showDate } from './proposal';
import type { Proposal, ProposalLocale, ProposalSettings, Sender } from './types';

const words = {
  id: {
    account: ['atas nama', '[bank, nomor rekening, dan nama pemilik]'],
    scope: '[Tulis daftar pekerjaan dalam bahasa Indonesia]',
    timeline: '[Tulis jadwal dalam bahasa Indonesia]',
    extra: '[Tulis syarat pembayaran tambahan dalam bahasa Indonesia]',
    alone: 'Perjanjian ini dibuat dalam bahasa Indonesia.',
    both: 'Perjanjian ini dibuat dalam bahasa Indonesia dan bahasa Inggris. Jika artinya berbeda, teks bahasa Indonesia yang berlaku.'
  },
  en: { account: ['in the name of', '[bank, account number and name of the holder]'], both: 'This agreement is made in Indonesian and English. Where the meaning differs, the Indonesian text applies.' }
};

/** The Indonesian agreement, and the English one with it for an English proposal. The scope is only written in the proposal's language. */
export function buildAgreement({ refNo, locale, data }: Pick<Proposal, 'refNo' | 'locale' | 'data'>, texts: ProposalSettings['agreement'], sender: Pick<Sender, 'address' | 'accounts'>, today: string) {
  const write = (language: ProposalLocale) => {
    const own = language === locale;
    const [inNameOf, noAccount] = words[language].account;
    const values: Record<string, string> = {
      date: showDate(today, language),
      company: siteProfile.organization.legalName,
      address: sender.address || (language === 'id' ? '[alamat Vanaila]' : '[address of Vanaila]'),
      client: data.clientName,
      title: data.title,
      proposal: `${refNo} (${showDate(data.date, language)})`,
      scope: own ? data.deliverables : words.id.scope,
      timeline: own ? data.timeline : words.id.timeline,
      price: paymentTerms(own || !data.extra ? data : { ...data, extra: words.id.extra }, language),
      accounts: sender.accounts.map(({ bank, number, name }) => `- ${bank} ${number}, ${inNameOf} ${name}`).join('\n') || `- ${noAccount}`,
      court: siteProfile.organization.locality,
      language: locale === 'id' ? words.id.alone : words[language].both
    };
    return texts[language].replace(/\{(\w+)\}/g, (all, key: string) => (Object.hasOwn(values, key) ? values[key] : all));
  };
  return { terms: write('id'), translation: locale === 'en' ? write('en') : '' };
}
