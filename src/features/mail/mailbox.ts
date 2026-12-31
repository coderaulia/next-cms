/** Reading, moving and sending. Server only. Nothing of an email is written to our database or disk. */
import { Readable } from 'node:stream';

import type { ImapFlow } from 'imapflow';

import { sendMail, type OutgoingMail } from '@/services/mail';
import { env } from '@/services/env';

import { assertLogin, connectImap, folderPath, inFolder, MailError, mailError, rememberBadLogin, withImap } from './imap';
import { cleanText, hasAttachment, isPicture, readStructure, threadHeaders, toAddresses, type Part, type Structure } from './parse';
import type { FolderKey, Message, MessageAction, MessageList, Outgoing, ReplyTo, SendResult } from './types';

export const pageSize = 30;
const maxText = 1024 * 1024;
const maxPictures = 2 * 1024 * 1024;
export const maxAttachment = 25 * 1024 * 1024;

const isoDate = (...dates: Array<Date | string | undefined>) => {
  for (const value of dates) {
    const date = new Date(value ?? '');
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return '';
};

export function listMessages(folder: FolderKey, { search = '', before = 0, uidValidity = '' } = {}): Promise<MessageList> {
  return withImap(async (client) => {
    const path = await folderPath(client, folder);
    let list: Omit<MessageList, 'unread'> = { messages: [], more: false, uidValidity: '' };
    if (path) {
      list = await inFolder(client, path, async (validity) => {
        if (before && validity !== uidValidity) throw new MailError('changed');
        // Lets the server tell about mail that arrived since the folder was opened.
        await client.noop();
        const query = search ? { deleted: false, or: [{ from: search }, { subject: search }, { body: search }] } : { deleted: false };
        const found = await client.search(query, { uid: true });
        if (!found) throw new MailError('failed');
        const older = found.filter((uid) => !before || uid < before).sort((a, b) => b - a);
        const uids = older.slice(0, pageSize);
        const rows = uids.length
          ? await client.fetchAll(uids.join(','), { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true }, { uid: true })
          : [];
        return {
          uidValidity: validity,
          more: older.length > uids.length,
          messages: rows
            .sort((a, b) => b.uid - a.uid)
            .map((row) => ({
              uid: row.uid,
              from: toAddresses(row.envelope?.from),
              to: toAddresses(row.envelope?.to),
              subject: cleanText(row.envelope?.subject),
              date: isoDate(row.internalDate, row.envelope?.date),
              unread: !row.flags?.has('\\Seen'),
              attachment: hasAttachment(row.bodyStructure as Structure | undefined)
            }))
        };
      });
    }
    const inbox = await client.status('INBOX', { unseen: true });
    return { ...list, unread: (inbox && inbox.unseen) || 0 };
  }, true);
}

/** Opens a folder and makes sure the number still means the same email. */
async function inMessageFolder<T>(client: ImapFlow, at: ReplyTo, work: () => Promise<T>) {
  const path = await folderPath(client, at.folder);
  if (!path) throw new MailError('not_found');
  return inFolder(client, path, async (validity) => {
    if (validity !== at.uidValidity) throw new MailError('changed');
    return work();
  });
}

async function fetchMessage(client: ImapFlow, uid: number) {
  const found = await client.fetchOne(
    String(uid),
    { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true, headers: ['references'] },
    { uid: true }
  );
  if (!found) throw new MailError('not_found');
  return found;
}

/** One part, with its transfer encoding removed and, for text, as UTF-8. */
async function readPart(client: ImapFlow, uid: number, part: Part, maxBytes: number, text = true) {
  const { content } = await client.download(String(uid), part.part, { uid: true, maxBytes, decodeText: text });
  const chunks: Buffer[] = [];
  if (content) for await (const chunk of content) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

export function readMessage(at: ReplyTo): Promise<Omit<Message, 'lead'>> {
  return withImap(
    (client) =>
      inMessageFolder(client, at, async () => {
        const found = await fetchMessage(client, at.uid);
        const parts = readStructure(found.bodyStructure as Structure | undefined);
        const read = async (part: Part | null) => (part ? (await readPart(client, at.uid, part, maxText)).toString('utf8') : '');
        const text = await read(parts.text);
        let html = await read(parts.html);
        const truncated = [parts.text, parts.html].some((part) => part !== null && part.size > maxText);

        // Pictures that are part of the email go into the HTML itself; the rest are files.
        const used = new Set<string>();
        let total = 0;
        for (const file of parts.files) {
          if (!file.cid || !isPicture(file.type) || total + file.size > maxPictures) continue;
          const references = new RegExp(`cid:${file.cid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=["'\\s)>])`, 'gi');
          if (!references.test(html)) continue;
          const data = await readPart(client, at.uid, file, maxPictures - total + 1, false);
          if (total + data.length > maxPictures) continue;
          total += data.length;
          used.add(file.part);
          const address = `data:${file.type};base64,${data.toString('base64')}`;
          html = html.replace(references, () => address);
        }

        const envelope = found.envelope ?? {};
        const from = toAddresses(envelope.from);
        const given = toAddresses(envelope.replyTo);
        // Servers repeat the sender here when the email has no Reply-To.
        const replyTo = given.length === 1 && given[0].address === from[0]?.address ? [] : given;
        const own = env.mailboxUser.toLowerCase();
        // Emails of the contact form come from ourselves, with the visitor in Reply-To.
        const sender = [...(from[0]?.address.toLowerCase() === own ? replyTo : from)][0]?.address.toLowerCase() ?? '';
        return {
          ...at,
          from,
          to: toAddresses(envelope.to),
          cc: toAddresses(envelope.cc),
          replyTo,
          subject: cleanText(envelope.subject),
          date: isoDate(found.internalDate, envelope.date),
          unread: !found.flags?.has('\\Seen'),
          text,
          html,
          truncated,
          attachments: parts.files.filter((file) => !used.has(file.part)).map(({ part, name, size }) => ({ part, name, size })),
          mailbox: env.mailboxUser,
          leadAddress: sender === own ? '' : sender
        };
      }),
    true
  );
}

const movesFrom: Record<'archive' | 'delete' | 'inbox', FolderKey[]> = {
  archive: ['inbox', 'sent', 'spam'],
  delete: ['inbox', 'sent', 'archive', 'spam'],
  inbox: ['archive', 'spam', 'trash']
};
const targets = { archive: 'archive', delete: 'trash', inbox: 'inbox' } as const;

export const actionAllowed = (folder: FolderKey, action: MessageAction) => action === 'read' || action === 'unread' || movesFrom[action].includes(folder);

export function actOnMessage(at: ReplyTo, action: MessageAction): Promise<void> {
  return withImap(async (client) => {
    if (!actionAllowed(at.folder, action)) throw new MailError('failed');
    const target = action === 'read' || action === 'unread' ? '' : await folderPath(client, targets[action], true);
    await inMessageFolder(client, at, async () => {
      await fetchMessage(client, at.uid);
      const uid = String(at.uid);
      const done =
        action === 'read'
          ? await client.messageFlagsAdd(uid, ['\\Seen'], { uid: true })
          : action === 'unread'
            ? await client.messageFlagsRemove(uid, ['\\Seen'], { uid: true })
            : await client.messageMove(uid, target, { uid: true });
      if (!done) throw new MailError('failed');
    });
  });
}

/** A file of an email, on a connection of its own, so that a slow download does not hold up the inbox. */
export async function openAttachment(at: ReplyTo, part: string) {
  const client = await connectImap();
  const limit = setTimeout(() => client.close(), 5 * 60_000);
  limit.unref?.();
  const close = () => {
    clearTimeout(limit);
    client.close();
  };
  try {
    const path = await folderPath(client, at.folder);
    if (!path) throw new MailError('not_found');
    const lock = await client.getMailboxLock(path);
    if (!client.mailbox || String(client.mailbox.uidValidity) !== at.uidValidity) throw new MailError('changed');
    const found = await fetchMessage(client, at.uid);
    const parts = readStructure(found.bodyStructure as Structure | undefined);
    // Only a part that this email has.
    const file = [...parts.files, parts.text, parts.html].find((entry) => entry?.part === part);
    if (!file) throw new MailError('not_found');
    if (file.size > maxAttachment) throw new MailError('too_large');
    const { content } = await client.download(String(at.uid), file.part, { uid: true, maxBytes: maxAttachment, decodeText: false });
    if (!content) throw new MailError('not_found');
    const stream = Readable.from(
      (async function* () {
        try {
          yield* content;
        } finally {
          lock.release();
          close();
        }
      })(),
      { objectMode: false }
    );
    return { name: file.name, stream };
  } catch (error) {
    close();
    throw mailError(error);
  }
}

/** The headers that keep a conversation together. An original that was moved meanwhile does not stop the answer. */
async function originalHeaders(at: ReplyTo) {
  try {
    return await withImap(
      (client) =>
        inMessageFolder(client, at, async () => {
          const { envelope, headers } = await fetchMessage(client, at.uid);
          return threadHeaders(envelope?.messageId ?? '', headers?.toString('utf8').replace(/\r?\n[ \t]+/g, ' ') ?? '', envelope?.inReplyTo ?? '');
        }),
      true
    );
  } catch (error) {
    const reason = mailError(error);
    if (reason.code === 'not_found' || reason.code === 'changed') return {};
    throw reason;
  }
}

async function send({ to, cc, subject, text, reply }: Outgoing): Promise<SendResult> {
  assertLogin();
  const mail: OutgoingMail = { to, cc, subject, text, ...(reply ? await originalHeaders(reply) : {}) };
  let raw: Buffer;
  try {
    raw = await sendMail(mail);
  } catch (error) {
    const reason = mailError(error);
    if (reason.code === 'wrong_password') rememberBadLogin();
    throw reason.code === 'timeout' ? new MailError('send_timeout') : reason;
  }
  // From here on the email is on its way: nothing may look like a failed send.
  let copied = false;
  try {
    await withImap(async (client) => {
      const done = await client.append(await folderPath(client, 'sent', true), raw, ['\\Seen']);
      if (!done) throw new MailError('failed');
    });
    copied = true;
  } catch (error) {
    console.error('[mail] the copy for Sent was not saved:', mailError(error).code);
  }
  if (reply) {
    await withImap((client) => inMessageFolder(client, reply, () => client.messageFlagsAdd(String(reply.uid), ['\\Answered'], { uid: true }))).catch(
      () => undefined
    );
  }
  return { sent: true, copied };
}

const sending = new Map<string, Promise<SendResult>>();

/** The same email asked for twice (a double click, a repeated request) is sent once. */
export function sendOnce(userId: string, mail: Outgoing): Promise<SendResult> {
  const key = `${userId}:${mail.sendId}`;
  let result = sending.get(key);
  if (!result) {
    result = send(mail);
    sending.set(key, result);
    result.then(
      () => setTimeout(() => sending.delete(key), 3_600_000).unref?.(),
      () => sending.delete(key)
    );
  }
  return result;
}
