'use client';

import { useState, type FormEvent } from 'react';

import { serviceCategories } from '@/features/cms/leads';
import type { ContactSubmission } from '@/features/cms/types';

import { AdminActionButton } from './AdminActionButton';
import { callAdmin } from './proposals/api';

/** For someone who wrote on WhatsApp or called, so that they get a status and a proposal like the others. */
export function AddLead({ onAdded, onCancel }: { onAdded: (lead: ContactSubmission) => void; onCancel: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const lead = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ submission: ContactSubmission }>('contact-submissions', 'POST', lead);
    setBusy(false);
    if (answer.ok) onAdded(answer.submission);
    else setError(answer.error);
  };

  return (
    <form className="admin-card admin-form-wrap mb-4" onSubmit={submit}>
      <div className="admin-grid-2">
        <label>Name<input name="name" required maxLength={120} /></label>
        <label>Company (optional)<input name="company" maxLength={160} /></label>
        <label>WhatsApp number<input name="phone" type="tel" placeholder="0812…" /></label>
        <label>Email<input name="email" type="email" maxLength={254} /></label>
      </div>
      <label>
        Service
        <select name="serviceCategory" required defaultValue="">
          <option value="" disabled>Choose a service</option>
          {Object.keys(serviceCategories).map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>What they asked for (optional; it is quoted in the proposal)<textarea name="projectOverview" rows={3} maxLength={5000} /></label>
      <p className="admin-subtle text-xs m-0">A number or an email is enough.</p>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <div className="flex gap-2">
        <AdminActionButton type="submit" variant="primary" disabled={busy}>{busy ? 'Saving...' : 'Save lead'}</AdminActionButton>
        <AdminActionButton onClick={onCancel}>Cancel</AdminActionButton>
      </div>
    </form>
  );
}
