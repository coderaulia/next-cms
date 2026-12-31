'use client';

import { useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { emailDocument, emailSandbox, linkify } from '@/features/mail/html';
import { addressLabel, otherReplyTo } from '@/features/mail/parse';
import type { Address, Message, MessageAction } from '@/features/mail/types';

import { formatDate } from './api';
import { LeadBox } from './LeadBox';

const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

const People = ({ label, list }: { label: string; list: Address[] }) =>
  list.length ? (
    <p className="m-0 text-sm break-words">
      <span className="admin-subtle">{label}: </span>
      {list.map(addressLabel).join(', ')}
    </p>
  ) : null;

type Props = {
  message: Message;
  mayEdit: boolean;
  busy: boolean;
  onAction: (action: MessageAction) => void;
  onReply: (all: boolean) => void;
  onLead: (lead: Message['lead']) => void;
};

/** Give it a key per email, so that "Show pictures" never carries over to the next one. */
export function MessageView({ message, mayEdit, busy, onAction, onReply, onLead }: Props) {
  const [pictures, setPictures] = useState(false);
  const [plain, setPlain] = useState(false);
  const { folder, html, text, uid, uidValidity, attachments } = message;
  const showHtml = Boolean(html) && !(plain && text);
  const replyTo = otherReplyTo(message);

  const button = (action: MessageAction, label: string) => (
    <AdminActionButton size="sm" disabled={busy} onClick={() => onAction(action)}>{label}</AdminActionButton>
  );

  return (
    <article className="grid gap-3 min-w-0">
      <div className="flex flex-wrap gap-2">
        <AdminActionButton size="sm" variant="primary" onClick={() => onReply(false)}>Reply</AdminActionButton>
        <AdminActionButton size="sm" onClick={() => onReply(true)}>Reply all</AdminActionButton>
        {button('unread', 'Mark unread')}
        {['inbox', 'sent', 'spam'].includes(folder) ? button('archive', 'Archive') : null}
        {folder !== 'trash' ? button('delete', 'Delete') : null}
        {['archive', 'spam', 'trash'].includes(folder) ? button('inbox', 'Move back to Inbox') : null}
      </div>

      <header className="grid gap-1">
        <h2 className="m-0 text-lg break-words">{message.subject || '(no subject)'}</h2>
        <People label="From" list={message.from} />
        <People label="To" list={message.to} />
        <People label="Cc" list={message.cc} />
        {replyTo.length ? (
          <p className="m-0 rounded-md border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800 break-words">
            Replies go to {replyTo.map(addressLabel).join(', ')}, not to the sender.
          </p>
        ) : null}
        <p className="m-0 text-xs admin-subtle">{formatDate(message.date)}</p>
      </header>

      <LeadBox key={message.leadAddress} message={message} mayEdit={mayEdit} onAdded={onLead} />

      {attachments.length ? (
        <ul className="m-0 grid list-none gap-1 p-0" aria-label="Attachments">
          {attachments.map((file) => (
            <li key={file.part} className="text-sm break-all">
              <a className="underline" href={`/api/admin/mail/messages/${folder}/${uid}/attachments/${file.part}?uidValidity=${uidValidity}`} download>
                {file.name}
              </a>{' '}
              <span className="admin-subtle">{fileSize(file.size)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {html ? (
        <div className="flex flex-wrap items-center gap-2">
          {showHtml && !pictures ? <AdminActionButton size="sm" onClick={() => setPictures(true)}>Show pictures</AdminActionButton> : null}
          {text ? <AdminActionButton size="sm" variant="ghost" onClick={() => setPlain(!plain)}>{plain ? 'Show formatted' : 'Show plain text'}</AdminActionButton> : null}
          {showHtml && !pictures ? <span className="text-xs admin-subtle">Pictures from outside tell the sender that you opened the email.</span> : null}
        </div>
      ) : null}
      {message.truncated ? <p className="m-0 text-sm admin-subtle">This email is very long: only the first part is shown.</p> : null}

      {showHtml ? (
        <iframe
          title="Email text"
          className="h-[65vh] w-full rounded-md border border-slate-200 bg-white"
          sandbox={emailSandbox}
          referrerPolicy="no-referrer"
          srcDoc={emailDocument(html, pictures)}
        />
      ) : (
        <div className="whitespace-pre-wrap break-words text-sm">
          {text
            ? linkify(text).map((piece, index) =>
                piece.href ? (
                  <a key={index} className="underline break-all" href={piece.href} target="_blank" rel="noopener noreferrer">{piece.text}</a>
                ) : (
                  piece.text
                )
              )
            : <span className="admin-subtle">This email has no text.</span>}
        </div>
      )}
    </article>
  );
}
