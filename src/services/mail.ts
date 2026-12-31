import nodemailer, { type Transporter } from 'nodemailer';

import { siteProfile } from '@/config/site-profile';
import { env } from '@/services/env';

export type OutgoingMail = {
  to: string[];
  cc?: string[];
  subject: string;
  text: string;
  html?: string;
  /** Message ids, so that mail programs keep a conversation together. */
  inReplyTo?: string;
  references?: string[];
};

/** "vanaila." is how the logo is written; as a sender the plain name reads better. */
export const mailSender = siteProfile.brand.wordmark.replace(/\.$/, '').replace(/^./, (first) => first.toUpperCase());

export const mailAvailable = () => Boolean(env.mailboxUser && env.mailboxPassword);

let transport: Transporter | null = null;
function getTransport() {
  const port = env.mailboxSmtpPort;
  // Never without encryption, except to a test server on this computer.
  const local = env.mailboxSmtpHost === '127.0.0.1';
  transport ??= nodemailer.createTransport({
    host: env.mailboxSmtpHost,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && !local,
    ignoreTLS: local,
    auth: { user: env.mailboxUser, pass: env.mailboxPassword },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    // Text comes from people: it may never name a file or address for us to open.
    disableFileAccess: true,
    disableUrlAccess: true
  });
  return transport;
}

/** Sends from our own mailbox. Returns the finished message, to keep a copy in "Sent". Throws when it was not accepted. */
export async function sendMail(mail: OutgoingMail): Promise<Buffer> {
  if (!mailAvailable()) throw new Error('No mailbox is set up.');
  const from = { name: mailSender, address: env.mailboxUser };
  const built = await nodemailer
    .createTransport({ streamTransport: true, buffer: true, newline: 'windows', disableFileAccess: true, disableUrlAccess: true })
    .sendMail({ from, ...mail });
  const raw = built.message as Buffer;
  await getTransport().sendMail({ envelope: { from: env.mailboxUser, to: [...mail.to, ...(mail.cc ?? [])] }, raw });
  return raw;
}
