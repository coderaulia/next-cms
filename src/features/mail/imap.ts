/** The connection to our mailbox. Server only. Errors from the server are reduced to a code: their text is never kept. */
import { createHash } from 'node:crypto';

import { ImapFlow } from 'imapflow';

import { mailAvailable } from '@/services/mail';
import { env } from '@/services/env';

import type { FolderKey } from './types';

export const mailErrors = {
  not_configured: [503, 'No mailbox is set up.'],
  wrong_password: [502, 'The mail server did not accept the address or password. Check MAILBOX_USER and MAILBOX_PASSWORD in the hosting panel.'],
  unreachable: [502, 'The mail server cannot be reached. Try again in a few minutes.'],
  timeout: [504, 'The mail server did not answer in time. Try again.'],
  send_timeout: [504, 'The mail server did not answer in time. The email may have been sent: check Sent or ask the recipient before sending it again.'],
  refused: [400, 'The mail server refused the email. Check the addresses.'],
  not_found: [404, 'This email is not there any more. Refresh the list.'],
  changed: [409, 'The folder changed on the server. Refresh the list.'],
  too_large: [413, 'This file is larger than 25 MB. Open it in your mail program.'],
  failed: [502, 'The mail server could not do that. Try again.']
} as const;
export type MailErrorCode = keyof typeof mailErrors;

export class MailError extends Error {
  constructor(readonly code: MailErrorCode) {
    super(code);
  }
}

export function mailError(error: unknown): MailError {
  if (error instanceof MailError) return error;
  const { code = '', authenticationFailed } = (error ?? {}) as { code?: string; authenticationFailed?: boolean };
  if (authenticationFailed || code === 'EAUTH') return new MailError('wrong_password');
  if (/TIMEOUT|TIMEDOUT/i.test(code)) return new MailError('timeout');
  if (/ECONN|ENOTFOUND|EAI_AGAIN|EHOST|ENETUNREACH|EPIPE|NoConnection|ESOCKET|EDNS|ETLS|CERT|ClosedAfterConnect/i.test(code)) return new MailError('unreachable');
  if (code === 'EENVELOPE' || code === 'EMESSAGE') return new MailError('refused');
  return new MailError('failed');
}

const connectTimeout = 10_000;
const commandTimeout = 30_000;
const idleClose = 60_000;
const rememberFailure = 60_000;

type Shared = {
  client: ImapFlow | null;
  connecting: Promise<ImapFlow> | null;
  active: number;
  idle: ReturnType<typeof setTimeout> | null;
  badLogin: { key: string; until: number } | null;
};
const store = globalThis as typeof globalThis & { __mail?: Shared };
const shared = (store.__mail ??= { client: null, connecting: null, active: 0, idle: null, badLogin: null });

const login = () =>
  createHash('sha256')
    .update(JSON.stringify([env.mailboxImapHost, env.mailboxImapPort, env.mailboxSmtpHost, env.mailboxUser, env.mailboxPassword]))
    .digest('hex');

/** A page that reloads must not try a wrong password again and again, or the provider blocks the mailbox. */
export function assertLogin() {
  if (!mailAvailable()) throw new MailError('not_configured');
  if (shared.badLogin && shared.badLogin.key === login() && shared.badLogin.until > Date.now()) throw new MailError('wrong_password');
}
export function rememberBadLogin() {
  shared.badLogin = { key: login(), until: Date.now() + rememberFailure };
}

function withTimeout<T>(work: Promise<T>, ms: number, stop: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new MailError('timeout'));
      stop();
    }, ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/** A new logged-in connection. The caller closes it. */
export async function connectImap(): Promise<ImapFlow> {
  assertLogin();
  const port = env.mailboxImapPort;
  // Never without encryption or an unchecked certificate, except to a test server on this computer.
  const local = env.mailboxImapHost === '127.0.0.1';
  const client = new ImapFlow({
    host: env.mailboxImapHost,
    port,
    secure: port === 993,
    doSTARTTLS: port === 993 ? undefined : !local,
    tls: { rejectUnauthorized: !local },
    auth: { user: env.mailboxUser, pass: env.mailboxPassword },
    logger: false,
    disableAutoIdle: true,
    connectionTimeout: connectTimeout,
    greetingTimeout: connectTimeout,
    // Longer than the idle close below; a single command has its own limit.
    socketTimeout: 90_000
  });
  // Without a listener a broken connection would stop the whole server.
  client.on('error', () => undefined);
  try {
    await withTimeout(client.connect(), 2 * connectTimeout, () => client.close());
    return client;
  } catch (error) {
    client.close();
    const reason = mailError(error);
    if (reason.code === 'wrong_password') rememberBadLogin();
    throw reason;
  }
}

function drop(client: ImapFlow) {
  if (shared.client === client) shared.client = null;
  client.close();
}

async function sharedClient() {
  if (shared.client?.usable) return shared.client;
  shared.connecting ??= connectImap()
    .then((client) => {
      client.on('close', () => {
        if (shared.client === client) shared.client = null;
      });
      shared.client = client;
      return client;
    })
    .finally(() => {
      shared.connecting = null;
    });
  return shared.connecting;
}

export function closeImap() {
  if (shared.idle) clearTimeout(shared.idle);
  const client = shared.client;
  shared.client = null;
  client?.logout().catch(() => client.close());
}

/** Runs on the shared connection. `retry` is for reading only: a broken connection is replaced and tried once more. */
export async function withImap<T>(work: (client: ImapFlow) => Promise<T>, retry = false): Promise<T> {
  assertLogin();
  if (shared.idle) clearTimeout(shared.idle);
  shared.active += 1;
  try {
    for (let attempt = 0; ; attempt += 1) {
      const client = await sharedClient();
      try {
        return await withTimeout(work(client), commandTimeout, () => drop(client));
      } catch (error) {
        const reason = mailError(error);
        const broken = !client.usable;
        if (broken) drop(client);
        if (retry && broken && attempt === 0 && reason.code !== 'timeout') continue;
        throw reason;
      }
    }
  } finally {
    shared.active -= 1;
    if (!shared.active) {
      shared.idle = setTimeout(closeImap, idleClose);
      shared.idle.unref?.();
    }
  }
}

export async function inFolder<T>(client: ImapFlow, path: string, work: (uidValidity: string) => Promise<T>): Promise<T> {
  const lock = await client.getMailboxLock(path);
  try {
    return await work(client.mailbox ? String(client.mailbox.uidValidity) : '');
  } finally {
    lock.release();
  }
}

const folderNames: Record<Exclude<FolderKey, 'inbox'>, { use: string; names: RegExp; create: string }> = {
  sent: { use: '\\Sent', names: /^sent( items| messages)?$/i, create: 'Sent' },
  archive: { use: '\\Archive', names: /^archives?$/i, create: 'Archive' },
  spam: { use: '\\Junk', names: /^(spam|junk|junk e-?mail)$/i, create: 'Junk' },
  trash: { use: '\\Trash', names: /^(trash|deleted( items| messages)?)$/i, create: 'Trash' }
};

/** Found by what the server says a folder is for, else by its name (INBOX.Sent at Hostinger). Empty when there is none. */
export async function folderPath(client: ImapFlow, key: FolderKey, create = false): Promise<string> {
  if (key === 'inbox') return 'INBOX';
  const { use, names, create: name } = folderNames[key];
  const list = await client.list();
  const found = list.find((box) => box.specialUse === use) ?? list.find((box) => names.test(box.name));
  if (found) return found.path;
  return create ? (await client.mailboxCreate(name)).path : '';
}
