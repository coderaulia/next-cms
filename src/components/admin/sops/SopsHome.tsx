'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { getServiceLabel } from '@/features/cms/servicePages';
import type { ContactSubmission } from '@/features/cms/types';
import { isDue, progress, readSteps, validateSops, type Checklist, type Sop } from '@/features/sops/sop';

import { callAdmin } from '../proposals/api';
import { ProgressBar } from './ProgressBar';

const views = { open: 'In progress', done: 'Finished or closed', all: 'All' };
const showDay = (value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function SopsHome({ user }: { user: AdminSessionUser }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [sops, setSops] = useState<Sop[] | null>(null);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [leads, setLeads] = useState<ContactSubmission[]>([]);
  const [view, setView] = useState<keyof typeof views>('open');
  const [starting, setStarting] = useState<Sop | null>(null);
  const [leadId, setLeadId] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void callAdmin<{ sops: Sop[]; checklists: Checklist[] }>('sops').then((answer) => {
      if (!answer.ok) return setError(answer.error);
      setSops(answer.sops);
      setChecklists(answer.checklists);
    });
    void callAdmin<{ submissions: ContactSubmission[] }>('contact-submissions').then((answer) => answer.ok && setLeads(answer.submissions));
  }, []);
  if (!sops) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading SOPs..." />;

  const mayTick = user.permissions.includes('content:edit');
  const mayChange = user.permissions.includes('settings:edit');
  const now = new Date();
  const list = checklists.map((item) => ({ ...item, ...progress(item), doneSteps: item.done }));
  const isOpen = (item: (typeof list)[number]) => !item.closedAt && item.done < item.total;
  const shown = list.filter((item) => view === 'all' || isOpen(item) === (view === 'open'));

  const load = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    setError('');
    setNotice('');
    let content: Sop[] | null = null;
    try {
      content = validateSops(JSON.parse(await chosen.text()));
    } catch {
      // Not JSON: the same message as for a file with other content.
    }
    if (!content) return setError('This is not a file with SOPs.');
    const replaced = content.filter(({ id }) => sops.some((sop) => sop.id === id));
    if (replaced.length && !window.confirm(`Replace ${replaced.length} SOPs that you already have? Your changes in them are lost:\n\n${replaced.map((sop) => sop.title).join('\n')}`)) return;
    setBusy(true);
    const answer = await callAdmin<{ sops: Sop[] }>('sops', 'PUT', { sops: content });
    setBusy(false);
    if (!answer.ok) return setError(answer.error);
    setSops(answer.sops);
    setNotice(`${content.length} SOPs added.`);
  };
  const download = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify({ sops }, null, 2)], { type: 'application/json' }));
    link.download = 'sops.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  const start = async () => {
    if (!starting) return;
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ checklist: Checklist }>('checklists', 'POST', { sopId: starting.id, title, leadId });
    setBusy(false);
    if (!answer.ok) return setError(answer.error);
    router.push(`/admin/sops/checklist/${answer.checklist.id}`);
  };
  const choose = (sop: Sop) => {
    setStarting(sop);
    setLeadId('');
    setTitle('');
  };

  return (
    <div className="admin-form-wrap">
      {error ? <p className="error" role="alert">{error}</p> : null}
      {notice ? <p className="admin-subtle text-sm m-0" role="status">{notice}</p> : null}

      <section className="admin-card">
        <div className="admin-inline-header flex-wrap gap-3 mb-4">
          <h2 className="m-0">Checklists</h2>
          <select aria-label="Show" value={view} onChange={(event) => setView(event.target.value as typeof view)} className="w-48">
            {Object.entries(views).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>For</th><th>Steps</th><th>Next step</th><th>Started</th></tr></thead>
            <tbody>
              {shown.map((item) => {
                const next = item.closedAt ? null : item.parts
                  .flatMap(({ text }, part) => readSteps(text).flatMap(({ steps }) => steps).map((step, index) => ({ key: `${part}.${index}`, title: step.title })))
                  .find(({ key }) => !item.doneSteps[key]);
                return (
                  <tr key={item.id}>
                    <td>
                      <Link href={`/admin/sops/checklist/${item.id}`} className="font-semibold text-blue-700 hover:underline">{item.title}</Link>
                      <span className="admin-subtle text-xs block mt-0.5">{item.parts.length > 1 ? 'Project' : item.parts[0]?.title}</span>
                    </td>
                    <td data-label="Steps"><ProgressBar done={item.done} total={item.total} label={`Steps done for ${item.title}`} /></td>
                    <td data-label="Next step">{item.closedAt ? 'Closed' : next?.title ?? 'Finished'}</td>
                    <td data-label="Started" className="whitespace-nowrap">{showDay(item.createdAt)}</td>
                  </tr>
                );
              })}
              {shown.length === 0 ? <tr><td colSpan={4} className="admin-subtle py-10 text-center">Nothing here. A project checklist starts by itself when you win a lead; the others start with a button below.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>

      {starting ? (
        <section className="admin-card admin-form-wrap" aria-label="Start a checklist">
          <h2 className="m-0">Start: {starting.title}</h2>
          <div className="admin-grid-2">
            <label>
              For
              <select autoFocus value={leadId} onChange={(event) => setLeadId(event.target.value)}>
                <option value="">Not for a lead</option>
                {leads.map(({ id, name, company }) => <option key={id} value={id}>{company ? `${name}, ${company}` : name}</option>)}
              </select>
            </label>
            <label>Name (optional)<input value={title} maxLength={200} placeholder={starting.repeat ? `For example: ${starting.repeat === 'weekly' ? 'week of ' : ''}${showDay(now.toISOString())}` : ''} onChange={(event) => setTitle(event.target.value)} /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminActionButton variant="primary" disabled={busy} onClick={start}>Start checklist</AdminActionButton>
            <AdminActionButton variant="ghost" onClick={() => setStarting(null)}>Cancel</AdminActionButton>
          </div>
        </section>
      ) : null}

      <section className="admin-card">
        <div className="admin-inline-header flex-wrap gap-3 mb-4">
          <h2 className="m-0">SOPs</h2>
          <div className="flex flex-wrap gap-2">
            {sops.length ? <AdminActionButton size="sm" onClick={download}>Download all</AdminActionButton> : null}
            {mayChange ? (
              <>
                <input ref={file} type="file" accept=".json,application/json" hidden onChange={load} />
                <AdminActionButton size="sm" disabled={busy} onClick={() => file.current?.click()}>Add from a file</AdminActionButton>
                <AdminActionButton size="sm" variant="primary" href="/admin/sops/new">New SOP</AdminActionButton>
              </>
            ) : null}
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>SOP</th><th>Used for</th><th>Starts</th><th>Actions</th></tr></thead>
            <tbody>
              {sops.map((sop) => (
                <tr key={sop.id}>
                  <td>
                    <Link href={`/admin/sops/${sop.id}`} className="font-semibold text-blue-700 hover:underline">{sop.title}</Link>
                    <span className="admin-subtle text-xs block mt-0.5">{sop.summary}</span>
                  </td>
                  <td data-label="Used for">{sop.service ? getServiceLabel(sop.service) : 'Everything'}</td>
                  <td data-label="Starts">
                    {sop.onWin ? 'When a lead is won' : sop.repeat ? `Every ${sop.repeat === 'weekly' ? 'week' : 'month'}` : 'By hand'}
                    {isDue(sop, checklists, now) ? <span className="admin-chip admin-chip-warning ml-2">To do this {sop.repeat === 'weekly' ? 'week' : 'month'}</span> : null}
                  </td>
                  <td data-actions>{mayTick ? <AdminActionButton size="sm" aria-label={`Start ${sop.title}`} onClick={() => choose(sop)}>Start</AdminActionButton> : null}</td>
                </tr>
              ))}
              {sops.length === 0 ? <tr><td colSpan={4} className="admin-subtle py-10 text-center">No SOPs yet. Add them from a file, or write one.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
