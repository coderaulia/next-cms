'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { progress, stepKeys, type Checklist } from '@/features/sops/sop';

import { callAdmin } from '../proposals/api';
import { ProgressBar } from './ProgressBar';
import { StepList } from './StepList';

export function ChecklistView({ id, user }: { id: string; user: AdminSessionUser }) {
  const router = useRouter();
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [note, setNote] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const waiting = useRef(0);

  useEffect(() => {
    void callAdmin<{ checklist: Checklist }>(`checklists/${id}`).then((answer) => {
      if (!answer.ok) return setError(answer.error);
      setChecklist(answer.checklist);
      setNote(answer.checklist.note);
    });
  }, [id]);
  const changed = Boolean(checklist && note !== checklist.note);
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);
  if (!checklist) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading checklist..." />;

  const mayTick = user.permissions.includes('content:edit');
  const all = progress(checklist);

  /** One after the other, so that quick ticks arrive in order. Only the last answer is shown: earlier ones miss later ticks. */
  const send = (body: object, saved: string) => {
    setError('');
    setNotice('');
    waiting.current += 1;
    queue.current = queue.current.then(async () => {
      const answer = await callAdmin<{ checklist: Checklist }>(`checklists/${id}`, 'PATCH', body);
      waiting.current -= 1;
      if (!answer.ok) {
        setError(answer.error);
        const real = await callAdmin<{ checklist: Checklist }>(`checklists/${id}`);
        if (real.ok && !waiting.current) setChecklist(real.checklist);
        return;
      }
      if (!waiting.current) setChecklist(answer.checklist);
      setNotice(saved);
    });
  };
  const tick = (key: string, done: boolean) => {
    // Shown at once; the server's answer follows.
    setChecklist((current) => {
      if (!current) return current;
      const next = { ...current.done };
      if (done) next[key] = { by: user.displayName || user.email, at: new Date().toISOString() };
      else delete next[key];
      return { ...current, done: next };
    });
    send({ step: key, done }, 'Saved.');
  };
  const remove = async () => {
    if (!window.confirm(`Delete the checklist for ${checklist.title} for good?`)) return;
    const answer = await callAdmin(`checklists/${id}`, 'DELETE');
    if (!answer.ok) return setError(answer.error);
    router.push('/admin/sops');
  };

  return (
    <div className="admin-form-wrap" style={{ maxWidth: 860 }}>
      <section className="admin-card admin-editor-toolbar">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="m-0">{checklist.title}</h2>
          {checklist.closedAt ? <span className="admin-chip admin-chip-muted">Closed</span> : all.done === all.total ? <span className="admin-chip admin-chip-success">Finished</span> : null}
          {checklist.leadId ? <Link href="/admin/contact-submissions" className="text-xs text-blue-700 hover:underline">Contact Leads</Link> : null}
          {checklist.proposalId ? <Link href={`/admin/documents/${checklist.proposalId}`} className="text-xs text-blue-700 hover:underline">Proposal</Link> : null}
          <span className="flex-1" />
          <AdminActionButton size="sm" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>{hideDone ? 'Show all steps' : 'Hide finished steps'}</AdminActionButton>
          {mayTick ? <AdminActionButton size="sm" onClick={() => send({ closed: !checklist.closedAt }, checklist.closedAt ? 'Opened again.' : 'Closed.')}>{checklist.closedAt ? 'Open again' : 'Close'}</AdminActionButton> : null}
          {user.permissions.includes('content:delete') ? <AdminActionButton size="sm" variant="ghost" onClick={remove}>Delete</AdminActionButton> : null}
        </div>
        <div className="mt-3"><ProgressBar {...all} label="Steps done" /></div>
        {error ? <p className="error text-sm mt-2 mb-0" role="alert">{error}</p> : null}
        <p className="admin-subtle text-xs mt-2 mb-0" role="status">{notice || 'Every tick is saved at once, with your name and the time.'}</p>
      </section>

      {checklist.parts.map((item, part) => {
        const keys = stepKeys(checklist.parts).filter((key) => key.startsWith(`${part}.`));
        const done = keys.filter((key) => checklist.done[key]).length;
        return (
          <section key={part} className="admin-card">
            <div className="admin-inline-header flex-wrap gap-3">
              <h2 className="m-0">{checklist.parts.length > 1 ? `${part + 1}. ` : ''}{item.title}</h2>
              <ProgressBar done={done} total={keys.length} label={`Steps done in ${item.title}`} />
            </div>
            <StepList text={item.text} part={part} done={checklist.done} hideDone={hideDone} disabled={!mayTick || Boolean(checklist.closedAt)} onTick={tick} />
            {hideDone && done === keys.length ? <p className="admin-subtle text-sm mt-3 mb-0">All steps here are finished.</p> : null}
          </section>
        );
      })}

      <section className="admin-card admin-form-wrap">
        <label>Notes<textarea rows={5} value={note} maxLength={5000} disabled={!mayTick} onChange={(event) => setNote(event.target.value)} /></label>
        <p className="admin-subtle text-xs m-0">For links, dates and what you agreed. Never write passwords here.</p>
        {mayTick ? <div><AdminActionButton disabled={!changed} onClick={() => send({ note }, 'Notes saved.')}>Save notes</AdminActionButton></div> : null}
      </section>
    </div>
  );
}
