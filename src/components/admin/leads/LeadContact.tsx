'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Mail, MessageCircle } from 'lucide-react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { lastContacted, messageLanguage, whatsappLink, type MessageLanguage } from '@/features/cms/leads';
import type { ContactSubmission } from '@/features/cms/types';

const button = 'admin-action-btn admin-action-btn-secondary admin-action-btn-sm';
const quiet = 'text-xs text-blue-700 underline w-fit !p-0 !min-h-0 !min-w-0';
const subject = 'Re: Consultation Inquiry - Vanaila';

type Props = {
  lead: ContactSubmission;
  mayEdit: boolean;
  mayMail: boolean;
  /** Returns why it failed, or nothing. */
  save: (changes: { phone?: string; contacted?: boolean }) => Promise<string>;
};

/** How to reach a lead, and when somebody last did. */
export function LeadContact({ lead, mayEdit, mayMail, save }: Props) {
  const [chosen, setChosen] = useState<MessageLanguage | null>(null);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const language = chosen ?? messageLanguage(lead.phone);

  const change = async (changes: { phone?: string; contacted?: boolean }) => {
    setBusy(true);
    setError('');
    const failed = await save(changes);
    setBusy(false);
    setError(failed);
    return !failed;
  };

  // Not awaited, so the link opens at once. The server sets the time.
  const record = () => {
    if (mayEdit) void change({ contacted: true });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const phone = String(new FormData(event.currentTarget).get('phone'));
    if (await change({ phone })) setTyping(false);
  };

  return (
    <div className="flex flex-col items-start gap-1.5 mt-2">
      <div className="flex flex-wrap items-center gap-2">
        {lead.phone ? (
          <>
            <a className={button} href={whatsappLink(lead.phone, lead.name, lead.serviceCategory, language)} target="_blank" rel="noopener noreferrer" onClick={record}>
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>WhatsApp</span>
            </a>
            <select aria-label={`Message language for ${lead.name}`} value={language} onChange={(event) => setChosen(event.target.value as MessageLanguage)} className="text-xs py-1 !w-auto">
              <option value="id">ID</option>
              <option value="en">EN</option>
            </select>
          </>
        ) : null}
        {lead.email ? (
          mayMail ? (
            <Link className={button} href={`/admin/inbox?${new URLSearchParams({ to: lead.email, name: lead.name, subject })}`} onClick={record}>
              <Mail className="w-3.5 h-3.5 text-blue-700" />
              <span>Email</span>
            </Link>
          ) : (
            <a className={button} href={`mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(subject)}`} onClick={record}>
              <Mail className="w-3.5 h-3.5 text-blue-700" />
              <span>Email</span>
            </a>
          )
        ) : null}
      </div>
      {lead.phone ? <span className="admin-subtle text-xs">+{lead.phone}</span> : null}
      {lead.email ? <span className="admin-subtle text-xs break-all">{lead.email}</span> : null}

      {mayEdit && typing ? (
        <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
          <label className="text-xs">
            WhatsApp number
            <input name="phone" type="tel" required maxLength={40} autoFocus placeholder="0812…" defaultValue={lead.phone ? `+${lead.phone}` : ''} className="text-xs py-1" />
          </label>
          <AdminActionButton type="submit" size="sm" variant="primary" disabled={busy}>Save number</AdminActionButton>
          <AdminActionButton size="sm" onClick={() => { setTyping(false); setError(''); }}>Cancel</AdminActionButton>
        </form>
      ) : mayEdit ? (
        <button type="button" className={quiet} onClick={() => setTyping(true)}>
          {lead.phone ? 'Change number' : 'Add WhatsApp number'}
        </button>
      ) : null}

      <span className="admin-subtle text-xs font-medium">{lastContacted(lead.contactedAt)}</span>
      {mayEdit ? (
        <div className="flex flex-wrap gap-3">
          <button type="button" className={quiet} disabled={busy} onClick={() => change({ contacted: true })}>Mark as contacted</button>
          {lead.contactedAt ? <button type="button" className={quiet} disabled={busy} onClick={() => change({ contacted: false })} title="Undo: not contacted yet">Undo</button> : null}
        </div>
      ) : null}
      {error ? <p className="error text-xs m-0" role="alert">{error}</p> : null}
    </div>
  );
}
