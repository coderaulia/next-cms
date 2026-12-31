import { env } from '@/services/env';
import { mailSender, sendMail } from '@/services/mail';

import { findCustomerForReset, makeResetToken } from './customers';

type Locale = 'en' | 'id';

const words = {
  en: {
    subject: 'Choose a new password',
    hello: (name: string) => `Hello ${name},`,
    who: 'Someone asked for a new password for the invitation account with this email address.',
    button: 'Choose a new password',
    works: 'The link works once, for one hour.',
    ignore: 'If you did not ask for this, ignore this email. Your password stays the same.'
  },
  id: {
    subject: 'Buat kata sandi baru',
    hello: (name: string) => `Halo ${name},`,
    who: 'Ada permintaan kata sandi baru untuk akun undangan dengan alamat email ini.',
    button: 'Buat kata sandi baru',
    works: 'Tautan ini berlaku satu jam dan hanya bisa dipakai sekali.',
    ignore: 'Jika Anda tidak memintanya, abaikan email ini. Kata sandi Anda tetap sama.'
  }
};

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Our own address from the settings, never from the request: a forged Host header must not end up in the link. */
export const resetLink = (token: string, locale: Locale) =>
  `${env.siteUrl.replace(/\/+$/, '')}${locale === 'id' ? '/id' : ''}/my-invitations#reset=${token}`;

export function resetMail(name: string, link: string, locale: Locale) {
  const w = words[locale];
  const brand = mailSender;
  const hello = w.hello(name.replace(/\s+/g, ' ').trim());
  const p = (text: string) => `<p style="margin:0 0 16px">${escape(text)}</p>`;
  return {
    subject: `${w.subject} | ${brand}`,
    text: [hello, w.who, link, w.works, w.ignore, brand].join('\n\n'),
    html: `<!doctype html><html lang="${locale}"><body style="margin:0;padding:24px;background:#f3eefc;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1d1333">`
      + `<div style="max-width:480px;margin:0 auto;padding:28px;background:#ffffff;border-radius:20px">${p(hello)}${p(w.who)}`
      + `<p style="margin:24px 0"><a href="${escape(link)}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#5b2be0;color:#ffffff;font-weight:bold;text-decoration:none">${escape(w.button)}</a></p>`
      + `${p(w.works)}${p(w.ignore)}<p style="margin:0;color:#5b4f75">${escape(brand)}</p></div></body></html>`
  };
}

/** Does nothing for an unknown or closed account. Only a short code is logged: no address, no link. */
export async function sendResetLink(email: string, locale: Locale) {
  try {
    const customer = await findCustomerForReset(email);
    if (!customer) return;
    const token = await makeResetToken(customer.id, 1);
    if (token) await sendMail({ to: [customer.email], ...resetMail(customer.name, resetLink(token, locale), locale) });
  } catch (error) {
    const code = String((error as { code?: unknown } | null)?.code ?? '');
    console.error(`[reset-mail] not sent: ${/^[A-Z0-9_]{1,24}$/.test(code) ? code : 'error'}`);
  }
}
