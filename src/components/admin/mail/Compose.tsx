'use client';

import { useRef, useState, type FormEvent } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { maxRecipients, splitAddresses } from '@/features/mail/parse';
import type { ReplyTo, SendResult } from '@/features/mail/types';

import { callMail } from './api';

export type Draft = {
  /** New for every email, so that one is never sent twice. */
  sendId: string;
  title: string;
  to: string;
  cc: string;
  subject: string;
  text: string;
  reply: ReplyTo | null;
  /** Shown above the form, for example where a reply goes. */
  note?: string;
};

export const newDraft = (values: Partial<Draft> = {}): Draft => ({
  sendId: crypto.randomUUID(),
  title: 'New email',
  to: '',
  cc: '',
  subject: '',
  text: '',
  reply: null,
  ...values
});

export function Compose({ draft, onDirty, onSent, onCancel }: { draft: Draft; onDirty: (dirty: boolean) => void; onSent: (result: SendResult) => void; onCancel: () => void }) {
  const [values, setValues] = useState({ to: draft.to, cc: draft.cc, subject: draft.subject, text: draft.text });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // State changes too late to stop the second click of a double click.
  const sending = useRef(false);

  const set = (name: keyof typeof values, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    onDirty(Object.entries(next).some(([key, entry]) => entry !== draft[key as keyof typeof values]));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending.current) return;
    const to = splitAddresses(values.to);
    const cc = splitAddresses(values.cc);
    if (!to?.length || !cc) return setError('Check the addresses. Separate more than one with a comma.');
    if (to.length + cc.length > maxRecipients) return setError(`At most ${maxRecipients} recipients.`);
    if (!values.text.trim()) return setError('Write a message first.');
    if (!values.subject.trim() && !window.confirm('Send without a subject?')) return;
    sending.current = true;
    setBusy(true);
    setError('');
    const answer = await callMail<SendResult>('send', { to, cc, subject: values.subject, text: values.text, sendId: draft.sendId, reply: draft.reply });
    sending.current = false;
    setBusy(false);
    if (answer.ok) onSent(answer.data);
    else setError(answer.message);
  };

  const field = (name: 'to' | 'cc' | 'subject', label: string, extra: object = {}) => (
    <label>
      {label}
      <input value={values[name]} onChange={(event) => set(name, event.target.value)} maxLength={name === 'subject' ? 300 : 2000} {...extra} />
    </label>
  );

  return (
    <form className="admin-form-wrap min-w-0" onSubmit={submit} noValidate>
      <h2 className="m-0 text-lg">{draft.title}</h2>
      {draft.note ? <p className="m-0 rounded-md border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800 break-words">{draft.note}</p> : null}
      {field('to', 'To', { inputMode: 'email', autoComplete: 'off', placeholder: 'name@example.com' })}
      {field('cc', 'Cc (optional)', { inputMode: 'email', autoComplete: 'off' })}
      {field('subject', 'Subject')}
      <label>Message<textarea rows={14} value={values.text} onChange={(event) => set('text', event.target.value)} /></label>
      <p className="admin-subtle text-xs m-0">Attachments cannot be sent from here yet.</p>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <AdminActionButton type="submit" variant="primary" disabled={busy}>{busy ? 'Sending...' : 'Send'}</AdminActionButton>
        <AdminActionButton onClick={onCancel} disabled={busy}>Cancel</AdminActionButton>
      </div>
    </form>
  );
}
