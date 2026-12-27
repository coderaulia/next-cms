'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { getServiceLabel, serviceDetailPageIds } from '@/features/cms/servicePages';
import { maxSopText, sopProblem, type Repeat, type Sop } from '@/features/sops/sop';

import { callAdmin } from '../proposals/api';
import { StepList } from './StepList';

type Starts = 'hand' | 'win' | Exclude<Repeat, ''>;

export function SopEditor({ id, user }: { id: string; user: AdminSessionUser }) {
  const router = useRouter();
  const [saved, setSaved] = useState<Sop | null>(null);
  const [sop, setSop] = useState<Sop | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void callAdmin<{ sops: Sop[] }>('sops').then((answer) => {
      if (!answer.ok) return setError(answer.error);
      const last = Math.max(0, ...answer.sops.map(({ position }) => position));
      const found = id === 'new'
        ? { id: crypto.randomUUID(), title: '', summary: '', service: null, onWin: false, repeat: '' as const, position: last + 10, text: '# First part\n- First step\n  How to do it.\n' }
        : answer.sops.find((item) => item.id === id);
      if (!found) return setError('This SOP no longer exists.');
      setSaved(found);
      setSop(found);
    });
  }, [id]);
  const changed = JSON.stringify(sop) !== JSON.stringify(saved);
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);
  if (!sop) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading SOP..." />;

  const locked = !user.permissions.includes('settings:edit');
  const set = (next: Partial<Sop>) => {
    setNotice('');
    setSop({ ...sop, ...next });
  };
  const problem = sopProblem(sop);
  const starts: Starts = sop.onWin ? 'win' : sop.repeat || 'hand';

  const save = async () => {
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ sops: Sop[] }>('sops', 'PUT', { sops: [sop] });
    setBusy(false);
    if (!answer.ok) return setError(answer.error);
    const stored = answer.sops.find((item) => item.id === sop.id) ?? sop;
    setSaved(stored);
    setSop(stored);
    setNotice('Saved. New checklists use this; the ones already started keep their steps.');
    if (id === 'new') router.replace(`/admin/sops/${sop.id}`);
  };
  const remove = async () => {
    if (!window.confirm(`Delete the SOP ${sop.title}? Checklists that were started stay.`)) return;
    const answer = await callAdmin(`sops/${sop.id}`, 'DELETE');
    if (!answer.ok) return setError(answer.error);
    setSop(saved);
    router.push('/admin/sops');
  };

  const steps = <section className="admin-card" aria-label="Steps"><h2 className="m-0">{sop.title || '…'}</h2><p className="admin-subtle text-sm mt-1 mb-0">{sop.summary}</p><StepList text={sop.text} /></section>;
  if (locked) return <div className="admin-form-wrap" style={{ maxWidth: 860 }}>{steps}</div>;

  return (
    <div className="admin-form-wrap">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <section className="admin-card admin-form-wrap">
          <label>Title<input value={sop.title} maxLength={200} onChange={(event) => set({ title: event.target.value })} /></label>
          <label>Summary<textarea rows={2} value={sop.summary} maxLength={1000} onChange={(event) => set({ summary: event.target.value })} /></label>
          <div className="admin-grid-2">
            <label>
              Used for
              <select value={sop.service ?? ''} onChange={(event) => set({ service: (event.target.value || null) as Sop['service'] })}>
                <option value="">Everything</option>
                {serviceDetailPageIds.map((service) => <option key={service} value={service}>{getServiceLabel(service)}</option>)}
              </select>
            </label>
            <label>
              Starts
              <select value={starts} onChange={(event) => {
                const next = event.target.value as Starts;
                set({ onWin: next === 'win', repeat: next === 'weekly' || next === 'monthly' ? next : '' });
              }}>
                <option value="hand">By hand</option>
                <option value="win">When a lead is won</option>
                <option value="weekly">Every week (a reminder)</option>
                <option value="monthly">Every month (a reminder)</option>
              </select>
            </label>
            <label>Order, low numbers first<input type="number" step={1} value={sop.position} onChange={(event) => set({ position: Math.trunc(Number(event.target.value)) })} /></label>
          </div>
          <label>Steps<textarea rows={26} value={sop.text} maxLength={maxSopText} onChange={(event) => set({ text: event.target.value })} /></label>
          <p className="admin-subtle text-xs m-0">
            “# ” starts a new part and “- ” a step. Write how to do it on the lines under the step, with two spaces in front. Lines with “&gt; ” there become a message with a copy button.
          </p>
          {error ? <p className="error" role="alert">{error}</p> : null}
          <p className="admin-subtle text-sm m-0" role="status">{problem ?? notice}</p>
          <div className="flex flex-wrap gap-2">
            <AdminActionButton variant="primary" disabled={busy || !changed || Boolean(problem)} onClick={save}>{busy ? 'Saving...' : 'Save'}</AdminActionButton>
            {id === 'new' ? null : <AdminActionButton variant="ghost" disabled={busy} onClick={remove}>Delete</AdminActionButton>}
          </div>
        </section>
        {steps}
      </div>
    </div>
  );
}
