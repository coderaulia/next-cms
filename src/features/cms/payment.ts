import { asString, isObject } from '@/lib/utils';

import type { PaymentAccount, PaymentSettings, SiteSettings } from './types';

export const maxPaymentAccounts = 10;
export const noPayment: PaymentSettings = { accounts: [], noteId: '', noteEn: '' };

const isComplete = (account: PaymentAccount) => Boolean(account.bank && account.number && account.name);

/** The accounts from Admin → Settings → Payment. Numbers keep digits, spaces and dashes only; empty rows are dropped. */
export function asPaymentSettings(input: unknown): PaymentSettings {
  const source = isObject(input) ? input : {};
  const accounts = (Array.isArray(source.accounts) ? source.accounts : []).filter(isObject).map((account) => ({
    bank: asString(account.bank).trim().slice(0, 40),
    number: asString(account.number).replace(/[^\d\s-]/g, '').trim().slice(0, 40),
    name: asString(account.name).trim().slice(0, 80),
    enabled: account.enabled !== false
  }));
  return {
    accounts: accounts.filter((account) => account.bank || account.number || account.name).slice(0, maxPaymentAccounts),
    noteId: asString(source.noteId).trim().slice(0, 500),
    noteEn: asString(source.noteEn).trim().slice(0, 500)
  };
}

/** What a customer sees: only accounts that are switched on and complete. */
export const shownPayment = ({ accounts, ...notes }: PaymentSettings): PaymentSettings => ({
  ...notes, accounts: accounts.filter((account) => account.enabled && isComplete(account))
});

/** Public pages send the site's settings to every visitor's browser; the accounts are for customers who ordered. */
export const withoutPayment = (settings: SiteSettings): SiteSettings => ({ ...settings, payment: noPayment });
