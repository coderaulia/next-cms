'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { callAdmin } from '@/components/admin/proposals/api';
import { serviceCategories } from '@/features/cms/leads';
import { htmlToText } from '@/features/mail/parse';
import type { Message } from '@/features/mail/types';

export function LeadBox({ message, mayEdit, onAdded }: { message: Message; mayEdit: boolean; onAdded: (lead: Message['lead']) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { lead, leadAddress } = message;

  if (lead) {
    return (
      <p className="m-0 text-sm">
        Lead: <Link href="/admin/contact-submissions" className="font-semibold underline">{lead.name}</Link>, {lead.status}
      </p>
    );
  }
  if (lead === undefined || !leadAddress || !mayEdit) return null;
  if (!open) {
    return (
      <div>
        <AdminActionButton size="sm" onClick={() => setOpen(true)}>Add as lead</AdminActionButton>
      </div>
    );
  }

  const sender = [...message.from, ...message.replyTo].find(({ address }) => address.toLowerCase() === leadAddress);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ submission: { name: string } }>('contact-submissions', 'POST', { ...fields, email: leadAddress });
    setBusy(false);
    if (answer.ok) onAdded({ name: answer.submission.name, status: 'New' });
    else setError(answer.error);
  };

  return (
    <form className="admin-card admin-form-wrap" onSubmit={submit}>
      <p className="m-0 text-sm break-all">New lead for {leadAddress}</p>
      <label>Name<input name="name" required maxLength={120} defaultValue={sender?.name.slice(0, 120)} /></label>
      <label>
        Service
        <select name="serviceCategory" required defaultValue="">
          <option value="" disabled>Choose a service</option>
          {Object.keys(serviceCategories).map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>What they asked for<textarea name="projectOverview" rows={5} maxLength={5000} defaultValue={(message.text || htmlToText(message.html)).slice(0, 5000)} /></label>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <AdminActionButton type="submit" variant="primary" disabled={busy}>{busy ? 'Saving...' : 'Save lead'}</AdminActionButton>
        <AdminActionButton onClick={() => setOpen(false)}>Cancel</AdminActionButton>
      </div>
    </form>
  );
}
