'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Paperclip } from 'lucide-react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { addressLabel, draftFromQuery, otherReplyTo, quoteOriginal, replyRecipients, replySubject } from '@/features/mail/parse';
import { folderLabels, type FolderKey, type Message, type MessageAction, type MessageList, type MessageSummary, type SendResult } from '@/features/mail/types';

import { callMail, formatDate } from './api';
import { Compose, newDraft, type Draft } from './Compose';
import { MessageView } from './MessageView';

const refreshEvery = 2 * 60_000;
const actionNotices: Record<MessageAction, string> = {
  read: '',
  unread: 'Marked as unread.',
  archive: 'Moved to Archive.',
  delete: 'Moved to Trash.',
  inbox: 'Moved back to Inbox.'
};

/** `draft` is an email someone wanted to write to a lead: it can go through their own mail program meanwhile. */
function Setup({ draft }: { draft: Draft | null }) {
  return (
    <div className="admin-card grid gap-2">
      <h2>Set up the mailbox</h2>
      <p className="m-0">Add these two variables in the hosting panel, then restart the website:</p>
      <ul className="m-0 pl-5 list-disc">
        <li><code>MAILBOX_USER</code>: the mailbox address</li>
        <li><code>MAILBOX_PASSWORD</code>: the password of that mailbox</li>
      </ul>
      <p className="m-0 admin-subtle">The password is never typed in the admin.</p>
      {draft?.to ? (
        <p className="m-0">
          Until then, <a className="font-semibold underline" href={`mailto:${encodeURIComponent(draft.to)}?subject=${encodeURIComponent(draft.subject)}`}>write to {draft.to} in your own mail program</a>.
        </p>
      ) : null}
    </div>
  );
}

export function Inbox({ user }: { user: AdminSessionUser }) {
  const [folder, setFolder] = useState<FolderKey>('inbox');
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [list, setList] = useState<MessageList | null>(null);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [setup, setSetup] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(0);
  const [message, setMessage] = useState<Message | null>(null);
  const [messageError, setMessageError] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const dirty = useRef(false);
  // Answers that arrive after the folder or email was changed are dropped.
  const listRequest = useRef(0);
  const messageRequest = useRef(0);

  const load = useCallback(
    async (mode: 'reset' | 'refresh' | 'older', current?: MessageList | null) => {
      const request = ++listRequest.current;
      if (mode !== 'refresh') setLoading(true);
      const query = new URLSearchParams({ folder, q: search });
      if (mode === 'older' && current?.messages.length) {
        query.set('before', String(current.messages[current.messages.length - 1].uid));
        query.set('uidValidity', current.uidValidity);
      }
      const answer = await callMail<MessageList>(`messages?${query}`);
      if (request !== listRequest.current) return;
      setLoading(false);
      if (!answer.ok) {
        if (answer.code === 'not_configured') setSetup(true);
        else setError(answer.message);
        return;
      }
      setError('');
      setUnread(answer.data.unread);
      setList((shown) => {
        const next = answer.data;
        if (mode === 'reset' || !shown || shown.uidValidity !== next.uidValidity) return next;
        if (mode === 'older') return { ...next, messages: [...shown.messages, ...next.messages] };
        // A refresh keeps the older emails that were loaded before.
        const oldest = next.messages.at(-1)?.uid;
        const kept = next.more && oldest ? shown.messages.filter((row) => row.uid < oldest) : [];
        return { ...next, more: kept.length ? shown.more : next.more, messages: [...next.messages, ...kept] };
      });
    },
    [folder, search]
  );

  useEffect(() => {
    setList(null);
    void load('reset');
  }, [load]);

  useEffect(() => {
    if (setup) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load('refresh');
    }, refreshEvery);
    return () => clearInterval(timer);
  }, [load, setup]);

  useEffect(() => {
    const wanted = draftFromQuery(window.location.search);
    if (!wanted) return;
    setDraft(newDraft(wanted));
    window.history.replaceState(window.history.state, '', window.location.pathname);
  }, []);

  // Unsent text: ask before the page is closed or another part of the admin is opened.
  useEffect(() => {
    const onUnload = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href]');
      if (!dirty.current || !link || link.getAttribute('target') === '_blank' || link.hasAttribute('download')) return;
      if (!window.confirm('Leave without sending this email?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  const closeDraft = () => {
    dirty.current = false;
    setDraft(null);
  };
  const mayDiscard = () => !dirty.current || window.confirm('Discard this email?');

  const closeMessage = () => {
    messageRequest.current += 1;
    setSelected(0);
    setMessage(null);
    setMessageError('');
  };

  const write = (next: Draft) => {
    if (!mayDiscard()) return;
    dirty.current = false;
    setNotice('');
    setDraft(next);
  };

  const patchRow = (uid: number, values: Partial<MessageSummary>) =>
    setList((shown) => shown && { ...shown, messages: shown.messages.map((row) => (row.uid === uid ? { ...row, ...values } : row)) });

  const open = async (row: MessageSummary) => {
    if (!list || !mayDiscard()) return;
    closeDraft();
    const request = ++messageRequest.current;
    setSelected(row.uid);
    setMessage(null);
    setMessageError('');
    setNotice('');
    const path = `messages/${folder}/${row.uid}`;
    const { uidValidity } = list;
    const answer = await callMail<{ message: Message }>(`${path}?uidValidity=${uidValidity}`);
    if (request !== messageRequest.current) return;
    if (!answer.ok) return setMessageError(answer.message);
    setMessage(answer.data.message);
    if (!answer.data.message.unread) return;
    const marked = await callMail(path, { action: 'read', uidValidity });
    if (!marked.ok) return;
    patchRow(row.uid, { unread: false });
    if (folder === 'inbox') setUnread((count) => Math.max(0, count - 1));
  };

  const act = async (action: MessageAction) => {
    if (!message) return;
    setBusy(true);
    const answer = await callMail(`messages/${message.folder}/${message.uid}`, { action, uidValidity: message.uidValidity });
    setBusy(false);
    if (!answer.ok) return setMessageError(answer.message);
    closeMessage();
    setNotice(actionNotices[action]);
    void load('refresh');
  };

  const reply = (all: boolean) => {
    if (!message) return;
    const { to, cc } = replyRecipients(message, all);
    const other = otherReplyTo(message);
    write(
      newDraft({
        title: all ? 'Reply all' : 'Reply',
        to: to.join(', '),
        cc: cc.join(', '),
        subject: replySubject(message.subject),
        text: quoteOriginal(message),
        reply: { folder: message.folder, uid: message.uid, uidValidity: message.uidValidity },
        note: other.length ? `This reply goes to ${other.map(addressLabel).join(', ')}, not to the sender ${message.from.map(addressLabel).join(', ')}.` : undefined
      })
    );
  };

  const sent = ({ copied }: SendResult) => {
    closeDraft();
    setNotice(copied ? 'Email sent.' : 'Email sent, but no copy was saved in Sent. Do not send it again.');
    void load('refresh');
  };

  const chooseFolder = (next: FolderKey) => {
    if (next === folder || !mayDiscard()) return;
    closeDraft();
    closeMessage();
    setNotice('');
    setError('');
    setFolder(next);
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    closeMessage();
    if (typed.trim() === search) void load('reset');
    else setSearch(typed.trim());
  };

  if (setup) return <Setup draft={draft} />;
  const reading = Boolean(draft || selected);

  return (
    <div className="grid gap-3 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <AdminActionButton variant="primary" onClick={() => write(newDraft())}>New email</AdminActionButton>
        <AdminActionButton onClick={() => void load('refresh')}>Refresh</AdminActionButton>
        <nav className="flex flex-wrap gap-1" aria-label="Folders">
          {(Object.keys(folderLabels) as FolderKey[]).map((key) => (
            <AdminActionButton key={key} size="sm" variant={key === folder ? 'primary' : 'ghost'} aria-current={key === folder ? 'page' : undefined} onClick={() => chooseFolder(key)}>
              {folderLabels[key]}
              {key === 'inbox' && unread ? ` (${unread})` : ''}
            </AdminActionButton>
          ))}
        </nav>
      </div>
      {notice ? <p className="m-0 rounded-md border border-emerald-200 bg-emerald-50 p-2 text-sm text-emerald-800" role="status">{notice}</p> : null}
      {error ? <p className="error" role="alert">{error}</p> : null}

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <section className={`admin-card min-w-0 gap-3 ${reading ? 'hidden lg:grid' : 'grid'}`} aria-label={folderLabels[folder]}>
          <form className="flex gap-2" role="search" onSubmit={submitSearch}>
            <input type="search" className="min-w-0 flex-1" aria-label="Search sender, subject or text" placeholder="Search" maxLength={200} value={typed} onChange={(event) => setTyped(event.target.value)} />
            <AdminActionButton type="submit" size="sm">Search</AdminActionButton>
          </form>
          <ul className="m-0 list-none p-0 divide-y divide-slate-200">
            {list?.messages.map((row) => {
              const people = folder === 'sent' ? row.to : row.from;
              return (
                <li key={row.uid}>
                  <button type="button" className={`!grid w-full min-w-0 !min-h-0 !justify-items-stretch !justify-stretch !gap-0.5 !rounded-md !border-0 !px-2 !py-2 !text-left !text-slate-900 !shadow-none ${row.uid === selected ? '!bg-slate-100' : '!bg-transparent hover:!bg-slate-50'} ${row.unread ? '!font-bold' : '!font-normal'}`} onClick={() => void open(row)}>
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm">
                        {row.unread ? <span className="sr-only">Unread. </span> : null}
                        {folder === 'sent' ? 'To: ' : ''}
                        {people[0]?.name || people[0]?.address || '(unknown)'}
                      </span>
                      <span className="shrink-0 text-xs admin-subtle">{formatDate(row.date)}</span>
                    </span>
                    {people[0]?.name ? <span className="truncate text-xs font-normal admin-subtle">{people[0].address}</span> : null}
                    <span className="flex items-center gap-1 text-sm">
                      {row.attachment ? <Paperclip size={14} className="shrink-0" role="img" aria-label="Has attachment" /> : null}
                      <span className="truncate">{row.subject || '(no subject)'}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {loading ? <AdminLoading label="Loading emails..." /> : null}
          {!loading && list && !list.messages.length ? <p className="m-0 admin-subtle">{search ? 'No email matches the search.' : 'No email here.'}</p> : null}
          {!loading && list?.more ? <AdminActionButton onClick={() => void load('older', list)}>Load older</AdminActionButton> : null}
          {!loading && !list ? <AdminActionButton onClick={() => void load('reset')}>Try again</AdminActionButton> : null}
        </section>

        <section className={`admin-card min-w-0 gap-3 ${reading ? 'grid' : 'hidden lg:grid'}`} aria-label={draft ? 'Write an email' : 'Email'}>
          {reading ? (
            <div className="lg:hidden">
              <AdminActionButton
                size="sm"
                onClick={() => {
                  if (!mayDiscard()) return;
                  closeDraft();
                  closeMessage();
                }}
              >
                Back
              </AdminActionButton>
            </div>
          ) : null}
          {draft ? (
            <Compose
              key={draft.sendId}
              draft={draft}
              onDirty={(value) => {
                dirty.current = value;
              }}
              onSent={sent}
              onCancel={() => {
                if (mayDiscard()) closeDraft();
              }}
            />
          ) : (
            <>
              {messageError ? <p className="error" role="alert">{messageError}</p> : null}
              {message ? (
                <MessageView
                  key={`${message.folder}-${message.uid}`}
                  message={message}
                  mayEdit={user.permissions.includes('content:edit')}
                  busy={busy}
                  onAction={(action) => void act(action)}
                  onReply={reply}
                  onLead={(lead) => setMessage({ ...message, lead })}
                />
              ) : selected ? (
                messageError ? null : <AdminLoading label="Opening the email..." />
              ) : (
                <p className="m-0 admin-subtle">Choose an email to read it.</p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
