import { defaultSettings } from '@/content/proposals';
import { isServiceDetailPageId, serviceDetailPageIds } from '@/features/cms/servicePages';
import { asString, isObject } from '@/lib/utils';

import { isSplit, nextStatuses } from './proposal';
import type { ProposalData, ProposalLocale, ProposalRules, ProposalSettings, ProposalStatus, ProposalText, Tax } from './types';

const isLocale = (value: unknown): value is ProposalLocale => value === 'id' || value === 'en';

const whole = (value: unknown, max: number, min = 0) => (Number.isInteger(value) && (value as number) >= min && (value as number) <= max ? (value as number) : null);
const isDate = (value: string) => /^20\d\d-\d\d-\d\d$/.test(value) && new Date(`${value}T00:00:00Z`).toJSON()?.slice(0, 10) === value;
const longText = 8000;
/** An agreement is longer than any other text. */
export const longAgreement = 20_000;

const taxOf = (value: unknown): Tax | null => (value === 0 || value === 11 ? value : null);

export function validateProposalData(input: unknown): ProposalData | null {
  if (!isObject(input)) return null;
  const text = (key: keyof ProposalData, max = longText) => {
    const value = asString(input[key]).trim();
    return value.length <= max ? value : null;
  };
  const data = {
    title: text('title', 200),
    clientName: text('clientName', 300),
    date: asString(input.date),
    summary: text('summary'),
    understanding: text('understanding'),
    approach: text('approach'),
    deliverables: text('deliverables'),
    timeline: text('timeline'),
    about: text('about'),
    price: whole(input.price, 100_000_000_000),
    currency: input.currency === 'IDR' || input.currency === 'USD' ? input.currency : null,
    tax: input.tax === undefined ? 0 : taxOf(input.tax),
    monthly: input.monthly === true,
    split: isSplit(input.split) ? input.split : null,
    revisions: whole(input.revisions, 20),
    fixDays: whole(input.fixDays, 730),
    validDays: whole(input.validDays, 365, 1),
    extra: text('extra')
  };
  if (!isDate(data.date) || Object.values(data).some((value) => value === null)) return null;
  return data as ProposalData;
}

export function validateNewProposal(input: unknown) {
  if (!isObject(input)) return null;
  const { service, locale } = input;
  const plan = asString(input.plan);
  const leadId = asString(input.leadId) || null;
  if (typeof service !== 'string' || !isServiceDetailPageId(service) || !isLocale(locale) || !/^plan-[\w-]{1,40}$/.test(plan)) return null;
  return { service, plan, locale, leadId };
}

export const validateProposalStatus = (value: unknown): ProposalStatus | null =>
  typeof value === 'string' && Object.hasOwn(nextStatuses, value) ? (value as ProposalStatus) : null;

const textKeys = Object.keys({ title: 0, summary: 0, excluded: 0, needs: 0, timeline: 0 } satisfies Record<keyof ProposalText, 0>) as Array<keyof ProposalText>;

/**
 * Reads saved settings. Whatever is missing gets our own words, so a service we add later has them too.
 * Null when something is filled in that cannot be used; an empty text field goes back to our own words.
 */
export function validateProposalSettings(input: unknown): ProposalSettings | null {
  const source = isObject(input) ? input : {};
  const given = isObject(source.rules) ? source.rules : {};
  const rules: Record<string, unknown> = { ...defaultSettings.rules, ...given };
  const numbers = {
    largeIdr: whole(rules.largeIdr, 100_000_000_000, 1),
    largeUsd: whole(rules.largeUsd, 100_000_000, 1),
    revisions: whole(rules.revisions, 20),
    fixDays: whole(rules.fixDays, 730),
    validDays: whole(rules.validDays, 365, 1),
    tax: taxOf(rules.tax)
  };
  if (!isSplit(rules.split) || !isSplit(rules.largeSplit) || Object.values(numbers).includes(null)) return null;

  let tooLong = false;
  const textOr = (value: unknown, fallback: string, max = longText) => {
    const text = asString(value).trim();
    if (text.length > max) tooLong = true;
    return text || fallback;
  };
  const about = isObject(source.about) ? source.about : {};
  const agreement = isObject(source.agreement) ? source.agreement : {};
  const templates = isObject(source.templates) ? source.templates : {};
  const perLocale = <T,>(make: (locale: ProposalLocale) => T) => ({ id: make('id'), en: make('en') });
  const settings: ProposalSettings = {
    rules: { ...(numbers as Omit<ProposalRules, 'split' | 'largeSplit'>), split: rules.split, largeSplit: rules.largeSplit },
    about: perLocale((locale) => textOr(about[locale], defaultSettings.about[locale])),
    agreement: perLocale((locale) => textOr(agreement[locale], defaultSettings.agreement[locale], longAgreement)),
    templates: Object.fromEntries(
      serviceDetailPageIds.map((service) => {
        const saved = isObject(templates[service]) ? templates[service] : {};
        return [
          service,
          perLocale((locale) => {
            const texts: Record<string, unknown> = isObject(saved[locale]) ? saved[locale] : {};
            return Object.fromEntries(textKeys.map((key) => [key, textOr(texts[key], defaultSettings.templates[service][locale][key])]));
          })
        ];
      })
    ) as ProposalSettings['templates']
  };
  return tooLong ? null : settings;
}
