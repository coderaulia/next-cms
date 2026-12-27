import type { Currency, Proposal, ProposalData, ProposalLocale, ProposalRules, ProposalStatus } from './types';

// What a proposal says about money and when it may be sent. No database here: the admin's preview uses it too.

const numbers: Record<Currency, Intl.NumberFormat> = { IDR: new Intl.NumberFormat('id-ID'), USD: new Intl.NumberFormat('en-US') };
export const money = (amount: number, currency: Currency) => `${currency === 'IDR' ? 'Rp' : '$'}${numbers[currency].format(amount)}`;

/** Reads a plan price such as "IDR 3.5 million", "IDR 200,000", "IDR 1.2M a month" or "$350". Null for "Custom quote". */
export function readPrice(text: string): { price: number; currency: Currency; monthly: boolean } | null {
  const monthly = /month|bulan/i.test(text);
  const dollars = /\$\s*(\d[\d,]*)/.exec(text);
  if (dollars) return { price: Number(dollars[1].replaceAll(',', '')), currency: 'USD', monthly };
  const [, millions, thousands] = /(?:IDR|Rp)\s*(?:(\d+(?:\.\d+)?)\s*(?:million|M)\b|(\d{1,3}(?:,\d{3})+))/i.exec(text) ?? [];
  if (!millions && !thousands) return null;
  return { price: millions ? Math.round(Number(millions) * 1_000_000) : Number(thousands.replaceAll(',', '')), currency: 'IDR', monthly };
}

export function splitFor(price: number, currency: Currency, monthly: boolean, rules: ProposalRules) {
  if (monthly) return [100];
  return price >= (currency === 'IDR' ? rules.largeIdr : rules.largeUsd) ? rules.largeSplit : rules.split;
}

export const isSplit = (parts: unknown): parts is number[] =>
  Array.isArray(parts) && parts.length >= 1 && parts.length <= 4 &&
  parts.every((part) => Number.isInteger(part) && part > 0) && parts.reduce((sum, part) => sum + part, 0) === 100;

/** The amount of each payment. The last one takes what rounding leaves, so together they are the price. */
export function payments(price: number, split: number[]) {
  const amounts = split.map((part) => Math.round((price * part) / 100));
  const others = amounts.slice(0, -1).reduce((sum, amount) => sum + amount, 0);
  return [...amounts.slice(0, -1), price - others];
}

export function validUntil({ date, validDays }: Pick<ProposalData, 'date' | 'validDays'>) {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + validDays);
  return day.toISOString().slice(0, 10);
}

/** YYYY-MM-DD, by the clock of our office. */
export const todayInJakarta = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

export const showDate = (date: string, locale: ProposalLocale) =>
  new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  );

const words = {
  id: {
    headings: { summary: 'Ringkasan', understanding: 'Kebutuhan Anda', approach: 'Cara kami bekerja', deliverables: 'Yang Anda terima', timeline: 'Waktu pengerjaan', investment: 'Biaya', about: 'Tentang kami' },
    noPrice: '[harga]',
    noTax: 'Tidak ada PPN di atas harga ini.',
    tax: (price: string, percent: number, amount: string) => `Sudah termasuk PPN ${percent}%: ${price} + ${amount}.`,
    total: (price: string) => `**Total: ${price}**`,
    perMonth: (price: string) => `**${price} per bulan**, dibayar sebelum setiap bulan dimulai.`,
    full: 'dibayar sebelum pekerjaan dimulai',
    first: 'sebelum pekerjaan dimulai',
    middle: 'di tengah pekerjaan, setelah Anda melihat hasil sementaranya',
    last: 'sebelum tayang atau serah terima',
    revisions: (count: number) => (count ? `Termasuk ${count} putaran revisi. Revisi berikutnya` : 'Revisi'),
    outside: 'dan permintaan di luar daftar ini kami hitung dulu, lalu kami kerjakan setelah Anda setuju.',
    fixes: (days: number) => `Jika ada kesalahan dari pihak kami, kami perbaiki gratis selama ${days} hari setelah tayang atau serah terima.`,
    valid: (date: string) => `Penawaran ini berlaku sampai **${date}**.`
  },
  en: {
    headings: { summary: 'Summary', understanding: 'What you need', approach: 'How we work', deliverables: 'What you get', timeline: 'Timeline', investment: 'Price', about: 'About us' },
    noPrice: '[price]',
    noTax: 'No VAT (PPN) is added to this price.',
    tax: (price: string, percent: number, amount: string) => `This includes ${percent}% VAT (PPN): ${price} + ${amount}.`,
    total: (price: string) => `**Total: ${price}**`,
    perMonth: (price: string) => `**${price} a month**, paid before each month starts.`,
    full: 'paid before we start',
    first: 'before we start',
    middle: 'halfway, after you have seen the work so far',
    last: 'before launch or handover',
    revisions: (count: number) => (count ? `${count} round${count === 1 ? '' : 's'} of revisions included. More revisions` : 'Revisions'),
    outside: 'and requests outside this list are quoted first, and we start on them after you agree.',
    fixes: (days: number) => `We fix our own mistakes for free for ${days} days after launch or handover.`,
    valid: (date: string) => `This offer is valid until **${date}**.`
  }
} satisfies Record<ProposalLocale, unknown>;

/** Always written from the numbers, so the text cannot say something else than the price. */
export function paymentTerms(data: ProposalData, locale: ProposalLocale) {
  const t = words[locale];
  const tax = Math.round((data.price * (data.tax ?? 0)) / 100);
  const total = data.price + tax;
  const price = data.price ? money(total, data.currency) : t.noPrice;
  const amounts = payments(total, data.split);
  const when = (index: number) => (index === 0 ? t.first : index === amounts.length - 1 ? t.last : t.middle);
  const terms = data.monthly
    ? [t.perMonth(price)]
    : amounts.length === 1
      ? [`${t.total(price)}, ${t.full}.`]
      : [t.total(price), amounts.map((amount, index) => `- ${data.split[index]}% (${money(amount, data.currency)}) ${when(index)}`).join('\n')];
  return [
    ...terms,
    tax ? t.tax(money(data.price, data.currency), data.tax ?? 0, money(tax, data.currency)) : t.noTax,
    `${t.revisions(data.revisions)} ${t.outside}`,
    data.fixDays ? t.fixes(data.fixDays) : '',
    data.extra
  ].filter(Boolean).join('\n\n');
}

export const priceSection = (data: ProposalData, locale: ProposalLocale) =>
  `${paymentTerms(data, locale)}\n\n${words[locale].valid(showDate(validUntil(data), locale))}`;

export function sectionsOf(data: ProposalData, locale: ProposalLocale) {
  const texts = { ...data, investment: priceSection(data, locale) };
  return Object.entries(words[locale].headings)
    .map(([key, heading]) => ({ key, heading, body: texts[key as keyof typeof words.id.headings].trim() }))
    .filter(({ body }) => body);
}

export const proposalText = ({ refNo, locale, data }: Pick<Proposal, 'refNo' | 'locale' | 'data'>) =>
  [`# ${data.title}`, `${refNo} · ${data.clientName} · ${showDate(data.date, locale)}`, ...sectionsOf(data, locale).map(({ heading, body }) => `## ${heading}\n\n${body}`)].join('\n\n');

/** "[…]" marks something we still have to write; a markdown link is not one. */
const blank = /\[[^\]\n]*\](?!\()/;

/** Why this proposal cannot be sent yet, or null. */
export function sendRefusal(data: ProposalData, locale: ProposalLocale): string | null {
  if (!data.title.trim() || !data.clientName.trim()) return 'Fill in the title and the client.';
  if (!data.price) return 'Fill in the price.';
  const text = [data.title, data.clientName, data.extra, ...sectionsOf(data, locale).map(({ body }) => body)].join('\n');
  const open = blank.exec(text)?.[0];
  return open ? `Replace ${open} with your own words.` : null;
}

/** Which statuses a proposal can get from here. Sent ones cannot be edited, so what we keep is what the client has. */
export const nextStatuses: Record<ProposalStatus, ProposalStatus[]> = {
  draft: ['sent'],
  sent: ['accepted', 'declined', 'draft'],
  accepted: ['sent'],
  declined: ['sent']
};
export const statusLabels: Record<ProposalStatus, string> = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Declined' };
