'use client';

import { useState, type FormEvent } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';

/** Our own note on a lead. */
export function LeadNote({ note, mayEdit, save }: { note: string; mayEdit: boolean; save: (note: string) => Promise<string> }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const failed = await save(draft ?? '');
    setBusy(false);
    setError(failed);
    if (!failed) setDraft(null);
  };

  if (draft !== null && mayEdit) {
    return (
      <form className="mt-2 flex flex-col gap-1.5" onSubmit={submit}>
        <label className="text-xs">
          Note (only visible to the team)
          <textarea rows={3} maxLength={2000} autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} className="text-xs" />
        </label>
        {error ? <p className="error text-xs m-0" role="alert">{error}</p> : null}
        <div className="flex gap-2">
          <AdminActionButton type="submit" size="sm" variant="primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</AdminActionButton>
          <AdminActionButton size="sm" onClick={() => { setDraft(null); setError(''); }}>Cancel</AdminActionButton>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-2 text-xs">
      {note ? (
        <p className="m-0 mb-1 rounded-lg border border-amber-200 bg-amber-50 p-2 text-slate-700 whitespace-pre-wrap break-words">
          <strong className="block">Team note (only visible to the team)</strong>
          {note}
        </p>
      ) : null}
      {mayEdit ? <button type="button" className="text-blue-700 underline !p-0 !min-h-0" onClick={() => setDraft(note)}>{note ? 'Edit note' : 'Add note'}</button> : null}
    </div>
  );
}
