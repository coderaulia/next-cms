/** Pure helpers: no connection, no settings. Everything that comes from an email is treated as untrusted. */
import { isFolderKey, type Address, type Message, type Outgoing } from './types';

export const maxRecipients = 10;
export const maxBodyBytes = 100 * 1024;

// Control characters and the ones that reorder or hide text, which can disguise a name or a file ending.
const hidden = /[\u0000-\u001F\u007F-\u009F\u00AD\u061C\u180E\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g;

export const cleanText = (value: unknown, max = 500) =>
  typeof value === 'string' ? value.replace(/[\t\r\n]+/g, ' ').replace(hidden, '').trim().slice(0, max) : '';

export const toAddresses = (list: ReadonlyArray<{ name?: string; address?: string }> | undefined): Address[] =>
  (list ?? [])
    .slice(0, 50)
    .map(({ name, address }) => ({ name: cleanText(name, 200), address: cleanText(address, 254) }))
    .filter(({ name, address }) => name || address);

/** The real address is always shown, because the name is whatever the sender typed. */
export const addressLabel = ({ name, address }: Address) => (name && name !== address ? `${name} <${address || 'no address'}>` : address);

const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
export const isEmail = (value: string) => value.length <= 254 && emailPattern.test(value);

/** "a@x.com, Name <b@x.com>" as addresses; null when one of them is not valid. */
export function splitAddresses(input: string): string[] | null {
  // A comma inside a quoted name does not separate addresses.
  const list = input
    .replace(/"[^"\r\n]*"/g, '')
    .split(/[,;]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => /<([^<>]*)>$/.exec(entry)?.[1].trim() ?? entry);
  return list.every(isEmail) ? list : null;
}

/** The part of bodyStructure (imapflow) that is used here. */
export type Structure = {
  part?: string;
  type: string;
  size?: number;
  encoding?: string;
  id?: string;
  parameters?: Record<string, string>;
  disposition?: string;
  dispositionParameters?: Record<string, string>;
  childNodes?: Structure[];
};

export type Part = { part: string; type: string; name: string; size: number; cid: string };

/** The text to show, and every other part as a file. */
export function readStructure(root: Structure | undefined) {
  let text: Part | null = null;
  let html: Part | null = null;
  const files: Part[] = [];
  const walk = (node: Structure, depth: number) => {
    const type = node.type.toLowerCase();
    if (type.startsWith('multipart/')) {
      if (depth < 20) node.childNodes?.forEach((child) => walk(child, depth + 1));
      return;
    }
    const given = node.dispositionParameters?.filename || node.parameters?.name || '';
    const encoded = node.size ?? 0;
    const part: Part = {
      part: node.part ?? '1',
      type,
      name: safeFileName(given, type === 'message/rfc822' ? 'message.eml' : 'attachment'),
      // What the file will be once decoded: base64 takes four characters and a line end for three bytes.
      size: node.encoding?.toLowerCase() === 'base64' ? Math.floor(encoded * 0.73) : encoded,
      cid: node.id?.replace(/^<|>$/g, '') ?? ''
    };
    const inline = node.disposition?.toLowerCase() !== 'attachment';
    if (inline && type === 'text/plain' && !text) text = part;
    else if (inline && type === 'text/html' && !html) html = part;
    else files.push(part);
  };
  if (root) walk(root, 0);
  return { text: text as Part | null, html: html as Part | null, files };
}

export const isPicture = (type: string) => /^image\/(png|jpeg|gif|webp)$/.test(type);

/** For the paperclip in the list. Pictures inside the text are not counted. */
export const hasAttachment = (root: Structure | undefined) => readStructure(root).files.some((file) => !(file.cid && isPicture(file.type)));

export function safeFileName(name: string, fallback = 'attachment') {
  const clean = cleanText(name, 1000).replace(/[\\/:*?"<>|]/g, '_').replace(/^\.+/, '').trim();
  if (clean.length <= 150) return clean || fallback;
  const ending = /\.[^.]{1,10}$/.exec(clean)?.[0] ?? '';
  return clean.slice(0, 150 - ending.length) + ending;
}

export function contentDisposition(name: string) {
  // Half a character, left by cutting a long name, would make encodeURIComponent throw.
  const safe = safeFileName(name).replace(/\p{Cs}/gu, '_');
  const plain = safe.replace(/[^ -~]|[%;]/g, '_');
  const encoded = encodeURIComponent(safe).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${plain}"; filename*=UTF-8''${encoded}`;
}

export const replySubject = (subject: string) => `Re: ${cleanText(subject, 290).replace(/^(\s*re\s*(\[\d+\])?\s*:\s*)+/i, '')}`.trim();

/** Reply goes to Reply-To when set; our own sent mail is answered to whom it was sent. */
export function replyRecipients(message: Pick<Message, 'from' | 'to' | 'cc' | 'replyTo' | 'mailbox'>, all: boolean) {
  const own = message.mailbox.toLowerCase();
  const fromUs = message.from[0]?.address.toLowerCase() === own;
  const first = message.replyTo.length ? message.replyTo : message.from;
  const seen = new Set([own]);
  const fresh = (list: Address[]) =>
    list.map(({ address }) => address).filter((address) => {
      const key = address.toLowerCase();
      if (!isEmail(address) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const to = fresh(fromUs && !message.replyTo.some(({ address }) => address.toLowerCase() !== own) ? message.to : first);
  const cc = all ? fresh(fromUs ? message.cc : [...message.to, ...message.cc]) : [];
  return { to, cc };
}

/** Reply-To that is not the sender, which the writer should see. */
export const otherReplyTo = (message: Pick<Message, 'from' | 'replyTo'>) => {
  const sender = message.from[0]?.address.toLowerCase();
  return message.replyTo.filter(({ address }) => address.toLowerCase() !== sender);
};

export function htmlToText(html: string) {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', apos: "'" };
  return html
    .replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h[1-6]|blockquote)\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] !== '#') return entities[code.toLowerCase()] ?? match;
      const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** The original under a reply, without words of any language. */
export function quoteOriginal(message: Pick<Message, 'from' | 'date' | 'text' | 'html'>) {
  const body = (message.text || htmlToText(message.html)).slice(0, 30_000).replace(/\r\n?/g, '\n').trimEnd();
  const who = message.from[0] ? addressLabel(message.from[0]) : '';
  const when = message.date.slice(0, 16).replace('T', ' ');
  return `\n\n----- ${when} UTC, ${who} -----\n${body.split('\n').map((line) => `> ${line}`).join('\n')}`;
}

const messageIds = (value: string) => value.match(/<[^<>\s]{1,250}>/g) ?? [];

/** In-Reply-To and References for an answer, from the headers of the original. */
export function threadHeaders(messageId: string, references: string, inReplyTo: string) {
  const id = messageIds(messageId)[0];
  if (!id) return {};
  const before = messageIds(references).length ? messageIds(references) : messageIds(inReplyTo).slice(0, 1);
  const all = [...before.filter((entry) => entry !== id), id];
  // The first one names the conversation, so it stays when the list is cut.
  return { inReplyTo: id, references: all.length > 20 ? [all[0], ...all.slice(-19)] : all };
}

const isUid = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0 && (value as number) < 2 ** 32;

/** What the browser sends to be mailed, or a sentence about what is wrong with it. */
export function validateOutgoing(input: unknown): Outgoing | string {
  const data = (input ?? {}) as Record<string, unknown>;
  const list = (value: unknown) =>
    Array.isArray(value) && value.length <= maxRecipients && value.every((entry) => typeof entry === 'string' && isEmail(entry)) ? (value as string[]) : null;
  const to = list(data.to);
  const cc = list(data.cc ?? []);
  if (!to?.length || !cc) return 'Check the addresses. At least one in To, at most 10 in total.';
  if (to.length + cc.length > maxRecipients) return 'At most 10 recipients.';
  const { subject, text, sendId } = data;
  if (typeof subject !== 'string' || subject.length > 300 || /[\r\n\u0000]/.test(subject)) return 'The subject is too long or has a line break.';
  if (typeof text !== 'string' || !text.trim()) return 'Write a message first.';
  if (new TextEncoder().encode(text).length > maxBodyBytes) return 'The message is too long (at most 100 KB).';
  if (typeof sendId !== 'string' || !/^[\w-]{8,64}$/.test(sendId)) return 'Reload the page and try again.';
  let reply: Outgoing['reply'] = null;
  if (data.reply) {
    const { folder, uid, uidValidity } = data.reply as Record<string, unknown>;
    if (!isFolderKey(folder) || !isUid(uid) || typeof uidValidity !== 'string' || !/^\d{1,20}$/.test(uidValidity)) return 'Reload the page and try again.';
    reply = { folder, uid, uidValidity };
  }
  return { to, cc, subject: subject.trim(), text: text.replace(/\u0000/g, ''), sendId, reply };
}

/** /admin/inbox?to=&name=&subject= opens a new email. It never sends. */
export function draftFromQuery(search: string) {
  const query = new URLSearchParams(search);
  const to = (query.get('to') ?? '').trim();
  if (!isEmail(to)) return null;
  const name = cleanText(query.get('name'), 120);
  return { to, subject: cleanText(query.get('subject'), 300), text: name ? `Hi ${name},\n\n` : '' };
}
