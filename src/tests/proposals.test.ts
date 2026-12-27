import { describe, expect, it } from 'vitest';

import { defaultSettings } from '@/content/proposals';
import { leadStatuses, phoneDigits, serviceCategories, serviceOfLead } from '@/features/cms/leads';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { serviceDetailPageIds } from '@/features/cms/servicePages';
import type { LandingPage, ServiceDetailPageId } from '@/features/cms/types';
import { validateContactSubmissionStatus, validateManualLead } from '@/features/cms/validators';
import { buildProposal, serviceOptions } from '@/features/proposals/build';
import { payments, priceSection, readPrice, sendRefusal, splitFor, validUntil } from '@/features/proposals/proposal';
import { buildAgreement } from '@/features/proposals/agreement';
import { agreementLink, studioLink } from '@/features/proposals/studio';
import type { ProposalData, ProposalLocale } from '@/features/proposals/types';
import { validateNewProposal, validateProposalData, validateProposalSettings } from '@/features/proposals/validators';

const pages = getDefaultContent().pages;
const lead = { name: 'Budi', company: 'PT Maju', projectOverview: 'Kami butuh website [cepat].\n\nUntuk 5 cabang.' };
const make = (service: ServiceDetailPageId, plan: string, locale: ProposalLocale, from: typeof lead | null = lead) =>
  buildProposal({
    page: pages[service] as LandingPage & { id: ServiceDetailPageId }, plan, locale, lead: from, settings: defaultSettings, today: '2026-12-27'
  })!;
const finished = (data: ProposalData) => ({ ...data, understanding: 'Clear.', timeline: 'Two weeks.' });

describe('prices', () => {
  it('reads every way a plan price is written', () => {
    expect(readPrice('IDR 3.5 million')).toEqual({ price: 3_500_000, currency: 'IDR', monthly: false });
    expect(readPrice('IDR 1.2 million a month')).toEqual({ price: 1_200_000, currency: 'IDR', monthly: true });
    expect(readPrice('IDR 200,000')?.price).toBe(200_000);
    expect(readPrice('$1,500')).toEqual({ price: 1500, currency: 'USD', monthly: false });
    expect(readPrice('Custom quote')).toBeNull();
  });

  it('splits a price into payments that add up', () => {
    expect(payments(1_000_001, [50, 50])).toEqual([500_001, 500_000]);
    expect(payments(350, [40, 30, 30])).toEqual([140, 105, 105]);
    expect(splitFor(14_999_999, 'IDR', false, defaultSettings.rules)).toEqual([50, 50]);
    expect(splitFor(15_000_000, 'IDR', false, defaultSettings.rules)).toEqual([40, 30, 30]);
    expect(splitFor(3500, 'USD', false, defaultSettings.rules)).toEqual([40, 30, 30]);
    expect(splitFor(20_000_000, 'IDR', true, defaultSettings.rules)).toEqual([100]);
  });
});

describe('tax', () => {
  const data = make('service-website-development', 'plan-1', 'id');

  it('is 0% unless someone chooses PPN, also in proposals saved before it could be chosen', () => {
    const { tax, ...older } = data;
    expect(tax).toBe(0);
    expect(priceSection(older, 'id')).toContain('Tidak ada PPN di atas harga ini.');
    expect(validateProposalData(older)?.tax).toBe(0);
    expect(validateProposalData({ ...data, tax: 12 })).toBeNull();
    expect(validateProposalSettings({ rules: { tax: 5 } })).toBeNull();
  });

  it('is part of the total and of every payment', () => {
    const text = priceSection({ ...data, tax: 11 }, 'id');
    expect(text).toContain('Total: Rp3.885.000');
    expect(text).toContain('PPN 11%: Rp3.500.000 + Rp385.000');
    expect(text).toContain('50% (Rp1.942.500)');
  });
});

describe('the agreement', () => {
  const agreement = (locale: ProposalLocale) => buildAgreement({ refNo: 'P-2026-001', locale, data: make('service-website-development', 'plan-1', locale) }, defaultSettings.agreement, sender, '2026-12-28');

  it('is in Indonesian, with the work and the price of the proposal', () => {
    const { terms, translation } = agreement('id');
    expect(translation).toBe('');
    for (const part of ['28 Desember 2026', 'PT Vanaila Digital Vision', 'Jalan Contoh 1, Bogor', 'Budi, PT Maju', 'Rp3.500.000', 'Tidak ada PPN', '- 5 halaman', 'P-2026-001', '- BCA 123 456, atas nama Nama Contoh']) expect(terms).toContain(part);
    expect(terms).not.toMatch(/\{\w+\}|berlaku sampai/);
  });

  it('has both languages for an English proposal, and asks us to write the scope in Indonesian', () => {
    const { terms, translation } = agreement('en');
    expect(terms).toContain('[Tulis daftar pekerjaan dalam bahasa Indonesia]');
    expect(terms).toContain('teks bahasa Indonesia yang berlaku');
    expect(translation).toContain('the Indonesian text applies');
    expect(translation).not.toMatch(/\{\w+\}/);
    const articles = (text: string) => text.match(/^## /gm)?.length;
    expect(articles(terms)).toBe(articles(translation));
  });

  it('opens in Studio as its own document', () => {
    const data = make('service-website-development', 'plan-1', 'id');
    const url = agreementLink({ id: 'b2f7c1d0-1111-4222-8333-444455556666', refNo: 'P-1', locale: 'id', data }, sender, defaultSettings.agreement, '2026-12-28');
    const sent = JSON.parse(Buffer.from(url.split('#import=')[1], 'base64url').toString('utf8'));
    expect(sent).toMatchObject({ id: 'b2f7c1d0-1111-4222-8333-444455556666-agreement', type: 'agreement', data: { refNo: 'P-1-A', senderName: 'PT Vanaila Digital Vision' } });
  });
});

describe('a new proposal', () => {
  it('starts from the plan on the service page and the message of the lead', () => {
    const data = make('service-website-development', 'plan-1', 'id');
    expect(data).toMatchObject({ title: 'Website untuk PT Maju', clientName: 'Budi, PT Maju', price: 3_500_000, currency: 'IDR', split: [50, 50], revisions: 2, fixDays: 30, validDays: 14 });
    expect(data.understanding).toContain('> Kami butuh website (cepat).');
    expect(data.approach).toMatch(/^1\. \*\*Bicara\.\*\*/);
    expect(priceSection(data, 'id')).toContain('- 50% (Rp1.750.000) sebelum pekerjaan dimulai');
    expect(priceSection(data, 'id')).toContain('10 Januari 2027');
  });

  it('is in dollars in English, with the price set for that service', () => {
    expect(make('service-website-development', 'plan-landing', 'en')).toMatchObject({ price: 350, currency: 'USD' });
    expect(make('service-official-business-email', 'plan-1', 'en')).toMatchObject({ price: 150, currency: 'USD' });
  });

  it('keeps what the videos page promises: 1 revision, and the monthly plan is paid by the month', () => {
    const data = make('service-marketing-videos', 'plan-3', 'id');
    expect(data).toMatchObject({ price: 1_200_000, monthly: true, revisions: 1, split: [100] });
    expect(priceSection(data, 'id')).toContain('Rp1.200.000 per bulan');
  });

  it.each(serviceDetailPageIds)('can be made for every plan of %s, in both languages', (service) => {
    const option = serviceOptions(Object.values(pages)).find(({ id }) => id === service)!;
    for (const locale of ['id', 'en'] as const) {
      expect(option.plans[locale].length).toBeGreaterThan(0);
      for (const { id, priceText } of option.plans[locale]) {
        const data = make(service, id, locale);
        expect(validateProposalData(data)).toEqual(data);
        expect(Boolean(data.price)).toBe(Boolean(priceText));
        expect(JSON.stringify(data)).not.toMatch(/\{(client|plan)\}/);
        expect(sendRefusal(data, locale)).not.toBeNull();
        expect(sendRefusal({ ...finished(data), price: data.price || 1 }, locale)).toBeNull();
      }
    }
  });

  it('cannot be sent without a price, a client or with an open blank', () => {
    const data = finished(make('service-website-development', 'plan-1', 'en'));
    expect(sendRefusal(data, 'en')).toBeNull();
    expect(sendRefusal({ ...data, price: 0 }, 'en')).toMatch(/price/);
    expect(sendRefusal({ ...data, clientName: ' ' }, 'en')).toMatch(/client/);
    expect(sendRefusal({ ...data, timeline: '[number] weeks' }, 'en')).toContain('[number]');
    expect(sendRefusal({ ...data, extra: 'See [our terms](https://vanaila.com/terms).' }, 'en')).toBeNull();
    expect(sendRefusal(make('service-website-development', 'plan-1', 'en', null), 'en')).not.toBeNull();
  });
});

describe('what the admin sends', () => {
  const data = make('service-website-development', 'plan-1', 'id');

  it('refuses proposals that do not add up', () => {
    for (const wrong of [{ split: [50, 40] }, { split: [] }, { price: -1 }, { price: 1.5 }, { date: '2026-02-30' }, { currency: 'EUR' }, { validDays: 0 }, { summary: 'x'.repeat(8001) }]) {
      expect(validateProposalData({ ...data, ...wrong })).toBeNull();
    }
    expect(validateProposalData(null)).toBeNull();
    expect(validateNewProposal({ service: 'home', plan: 'plan-1', locale: 'id' })).toBeNull();
    expect(validateNewProposal({ service: 'service-website-development', plan: 'hero', locale: 'id' })).toBeNull();
  });

  it('counts the days a proposal is valid over the end of a year', () => {
    expect(validUntil({ date: '2026-12-27', validDays: 14 })).toBe('2027-01-10');
  });

  it('fills settings that miss something with our own words, and refuses wrong numbers', () => {
    expect(validateProposalSettings(undefined)).toEqual(defaultSettings);
    const changed = validateProposalSettings({ rules: { validDays: 7 }, templates: { 'service-ai-for-business': { id: { title: 'AI', summary: ' ' } } } })!;
    expect(changed.rules).toEqual({ ...defaultSettings.rules, validDays: 7 });
    expect(changed.templates['service-ai-for-business'].id).toEqual({ ...defaultSettings.templates['service-ai-for-business'].id, title: 'AI' });
    expect(validateProposalSettings({ rules: { split: [60, 60] } })).toBeNull();
    expect(validateProposalSettings({ rules: { validDays: 0 } })).toBeNull();
  });
});

describe('leads', () => {
  it('turns phone numbers into what WhatsApp needs', () => {
    expect(phoneDigits('0812-3456 7890')).toBe('6281234567890');
    expect(phoneDigits('81234567890')).toBe('6281234567890');
    expect(phoneDigits('+62 812 3456 7890')).toBe('6281234567890');
    expect(phoneDigits('+81 90 1234 5678')).toBe('819012345678');
    expect(phoneDigits('12')).toBe('');
  });

  it('accepts a lead by hand with a number or an email', () => {
    const typed = { name: 'Sari', serviceCategory: 'Website Development' };
    expect(validateManualLead({ ...typed, phone: '0812 3456 7890' })).toMatchObject({ phone: '6281234567890', email: '', projectOverview: '' });
    expect(validateManualLead({ ...typed, email: 'sari@example.com' })).toMatchObject({ phone: '', email: 'sari@example.com' });
    expect(validateManualLead(typed)).toBeNull();
    expect(validateManualLead({ ...typed, email: 'sari@example.com', phone: '12' })).toBeNull();
    expect(validateManualLead({ ...typed, phone: '081234567890', serviceCategory: 'toString' })).toBeNull();
  });

  it('knows the service for every choice in the form', () => {
    expect(serviceOfLead('Partnership / Referral, High-Conversion Landing Page')).toEqual({ service: 'service-website-development', plan: 'plan-landing' });
    expect(serviceOfLead('Partnership / Referral')).toBeNull();
    const covered = new Set(Object.values(serviceCategories).map((item) => item?.service).filter(Boolean));
    expect(covered.size).toBe(serviceDetailPageIds.length);
    for (const status of Object.keys(leadStatuses)) expect(validateContactSubmissionStatus(status)).toBe(status);
  });
});

const sender = { name: 'Vanaila', email: 'halo@vanaila.com', address: 'Jalan Contoh 1, Bogor', accounts: [{ bank: 'BCA', number: '123 456', name: 'Nama Contoh', enabled: true }] };

describe('opening a proposal in Studio', () => {
  it('sends the texts and the written price after the #, never to a server', () => {
    const data = { ...make('service-website-development', 'plan-1', 'id'), about: 'Kami “Vanaila” 👋' };
    const url = new URL(studioLink({ id: 'b2f7c1d0-1111-4222-8333-444455556666', refNo: 'VNL-1', locale: 'id', data }, sender));
    expect(url.origin + url.pathname + url.search).toBe('https://studio.vanaila.com/app/documents');
    const sent = JSON.parse(Buffer.from(url.hash.replace('#import=', ''), 'base64url').toString('utf8'));
    expect(sent).toMatchObject({ v: 1, type: 'proposal', data: { senderName: 'Vanaila', senderEmail: 'halo@vanaila.com', locale: 'id', refNo: 'VNL-1', about: 'Kami “Vanaila” 👋', investment: priceSection(data, 'id') } });
  });
});
