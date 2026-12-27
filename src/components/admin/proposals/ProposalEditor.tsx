'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { nextStatuses, proposalText, sendRefusal, splitFor, todayInJakarta } from '@/features/proposals/proposal';
import { agreementLink, studioLink } from '@/features/proposals/studio';
import type { Proposal, ProposalData, ProposalSettings, ProposalStatus, Sender, Tax } from '@/features/proposals/types';

import { callAdmin } from './api';
import { ProposalPreview } from './ProposalPreview';
import { ProposalStatusChip } from './ProposalStatusChip';
import { TaxOptions } from './TaxOptions';
import { SplitField } from './SplitField';

type TextKey = 'summary' | 'understanding' | 'approach' | 'deliverables' | 'timeline' | 'about' | 'extra';
const texts: Array<[TextKey, string, number]> = [
  ['summary', 'Summary', 4],
  ['understanding', 'What the client needs', 8],
  ['approach', 'How we work', 7],
  ['deliverables', 'What they get, and what is not included', 12],
  ['timeline', 'Timeline, and what we need from them', 9],
  ['extra', 'Extra payment terms (optional)', 3],
  ['about', 'About us', 6]
];
type NumberKey = 'price' | 'revisions' | 'fixDays' | 'validDays';

/** What the buttons say, seen from the status the proposal has now. */
const moves: Record<ProposalStatus, Partial<Record<ProposalStatus, string>>> = {
  draft: { sent: 'Mark as sent' },
  sent: { accepted: 'Accepted', declined: 'Declined', draft: 'Back to draft' },
  accepted: { sent: 'Undo accepted' },
  declined: { sent: 'Undo declined' }
};

export function ProposalEditor({ id, user }: { id: string; user: AdminSessionUser }) {
  const router = useRouter();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [data, setData] = useState<ProposalData | null>(null);
  const [settings, setSettings] = useState<ProposalSettings | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [sender, setSender] = useState<Sender | null>(null);
  const [checklistId, setChecklistId] = useState('');
  const [splitKey, setSplitKey] = useState(0);

  const show = (next: Proposal) => {
    setProposal(next);
    setData(next.data);
  };
  useEffect(() => {
    void callAdmin<{ proposal: Proposal; sender: Sender }>(`proposals/${id}`).then((answer) => {
      if (!answer.ok) return setError(answer.error);
      setSender(answer.sender);
      show(answer.proposal);
    });
    void callAdmin<{ settings: ProposalSettings }>('proposals/settings').then((answer) => answer.ok && setSettings(answer.settings));
  }, [id]);

  const changed = Boolean(proposal && data && JSON.stringify(proposal.data) !== JSON.stringify(data));
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  if (!proposal || !data) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading proposal..." />;

  const mayEdit = user.permissions.includes('content:edit');
  const locked = proposal.status !== 'draft' || !mayEdit;
  const set = (change: Partial<ProposalData>) => {
    setNotice('');
    setData({ ...data, ...change });
  };
  const rules = settings?.rules;
  const usual = rules && data.price ? splitFor(data.price, data.currency, data.monthly, rules) : data.split;
  const refusal = proposal.status === 'draft' ? sendRefusal(data, proposal.locale) : null;

  const run = async (work: () => Promise<string | null>) => {
    setBusy(true);
    setError('');
    setNotice('');
    const problem = await work();
    setBusy(false);
    if (problem) setError(problem);
    return !problem;
  };
  const save = async () => {
    const answer = await callAdmin<{ proposal: Proposal }>(`proposals/${id}`, 'PUT', data);
    if (!answer.ok) return answer.error;
    show(answer.proposal);
    setNotice('Saved.');
    return null;
  };
  const move = async (status: ProposalStatus) => {
    const problem = changed ? await save() : null;
    if (problem) return problem;
    const answer = await callAdmin<{ proposal: Proposal; checklistId: string | null }>(`proposals/${id}`, 'PATCH', { status });
    if (!answer.ok) return answer.error;
    show(answer.proposal);
    setChecklistId(answer.checklistId ?? '');
    setNotice(answer.proposal.leadId && status !== 'draft' ? 'Status saved. The lead was updated too.' : 'Status saved.');
    return null;
  };
  const copy = async () => {
    const text = proposalText({ ...proposal, data });
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Copied.');
    } catch {
      setError('Your browser does not allow copying here.');
    }
  };
  const openStudio = () => {
    if (!sender) return;
    // Before saving: browsers block a new tab that opens after waiting.
    window.open(studioLink({ ...proposal, data }, sender), '_blank', 'noopener');
    if (changed && !locked) void run(save);
  };
  const openAgreement = () => {
    if (sender && settings) window.open(agreementLink({ ...proposal, data }, sender, settings.agreement, todayInJakarta()), '_blank', 'noopener');
  };
  const remove = async () => {
    if (!window.confirm(`Delete ${proposal.refNo} for good?`)) return;
    await run(async () => {
      const answer = await callAdmin(`proposals/${id}`, 'DELETE');
      if (!answer.ok) return answer.error;
      setData(proposal.data);
      router.push('/admin/documents');
      return null;
    });
  };

  const number = (key: NumberKey, label: string, max: number, min = 0) => (
    <label>
      {label}
      <input type="number" min={min} max={max} step={1} value={data[key] || (key === 'price' ? '' : data[key])} disabled={locked} onChange={(event) => set({ [key]: Math.min(max, Math.max(0, Math.trunc(Number(event.target.value)))) })} />
    </label>
  );

  return (
    <div className="admin-form-wrap">
      <section className="admin-card admin-editor-toolbar">
        <div className="flex flex-wrap items-center gap-2">
          <strong>{proposal.refNo}</strong>
          <ProposalStatusChip status={proposal.status} />
          {proposal.leadId ? <Link href="/admin/contact-submissions" className="text-xs text-blue-700 hover:underline">Contact Leads</Link> : null}
          {checklistId ? <Link href={`/admin/sops/checklist/${checklistId}`} className="text-xs font-semibold text-blue-700 hover:underline">Open the project checklist</Link> : null}
          <span className="flex-1" />
          <AdminActionButton onClick={copy}>Copy text</AdminActionButton>
          <AdminActionButton disabled={busy} onClick={openStudio}>Design and PDF in Studio</AdminActionButton>
          {proposal.status === 'sent' || proposal.status === 'accepted' ? <AdminActionButton disabled={busy || !settings} onClick={openAgreement}>Agreement in Studio</AdminActionButton> : null}
          {mayEdit ? (
            <>
              {proposal.status === 'draft' ? <AdminActionButton disabled={busy || !changed} onClick={() => run(save)}>{changed ? 'Save' : 'Saved'}</AdminActionButton> : null}
              {nextStatuses[proposal.status].map((status) => (
                <AdminActionButton key={status} variant={status === 'sent' || status === 'accepted' ? 'primary' : 'secondary'} disabled={busy || Boolean(status === 'sent' && refusal)} onClick={() => run(() => move(status))}>
                  {moves[proposal.status][status]}
                </AdminActionButton>
              ))}
            </>
          ) : null}
          {user.permissions.includes('content:delete') ? <AdminActionButton variant="ghost" disabled={busy} onClick={remove}>Delete</AdminActionButton> : null}
        </div>
        {error ? <p className="error text-sm mt-2 mb-0" role="alert">{error}</p> : null}
        <p className="admin-subtle text-xs mt-2 mb-0" role="status">
          {notice || (proposal.status === 'draft'
            ? refusal ? `Before you can send it: ${refusal}` : 'Ready to send.'
            : 'The text is locked, so it stays what the client received.')}
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <section className="admin-card admin-form-wrap">
          <label>Title<input value={data.title} maxLength={200} disabled={locked} onChange={(event) => set({ title: event.target.value })} /></label>
          <div className="admin-grid-2">
            <label>Client<input value={data.clientName} maxLength={300} disabled={locked} onChange={(event) => set({ clientName: event.target.value })} /></label>
            <label>Date<input type="date" value={data.date} disabled={locked} onChange={(event) => event.target.value && set({ date: event.target.value })} /></label>
            {number('price', 'Price, as a whole number', 100_000_000_000)}
            <label>
              Currency
              <select value={data.currency} disabled={locked} onChange={(event) => set({ currency: event.target.value as ProposalData['currency'] })}>
                <option value="IDR">Rupiah</option>
                <option value="USD">US dollars, for clients abroad</option>
              </select>
            </label>
            <label>
              Tax
              <select value={data.tax ?? 0} disabled={locked} onChange={(event) => set({ tax: Number(event.target.value) as Tax })}>
                <TaxOptions />
              </select>
            </label>
            <label>
              Paid
              <select value={data.monthly ? 'month' : 'project'} disabled={locked} onChange={(event) => set({ monthly: event.target.value === 'month' })}>
                <option value="project">For the project</option>
                <option value="month">Every month</option>
              </select>
            </label>
            {data.monthly ? null : <SplitField key={`${proposal.updatedAt} ${splitKey}`} label="Payments in percent" value={data.split} disabled={locked} onChange={(split) => set({ split })} />}
            {number('revisions', 'Rounds of revisions', 20)}
            {number('fixDays', 'Free fixes, in days', 730)}
            {number('validDays', 'Valid for, in days', 365, 1)}
          </div>
          {!locked && !data.monthly && usual.join() !== data.split.join() ? (
            <p className="admin-subtle text-xs m-0">
              Your terms for this price are {usual.join(' / ')}. <button type="button" className="text-blue-700 underline" onClick={() => { set({ split: usual }); setSplitKey(splitKey + 1); }}>Use them</button>
            </p>
          ) : null}
          {texts.map(([key, label, rows]) => (
            <label key={key}>{label}<textarea rows={rows} value={data[key]} maxLength={8000} disabled={locked} onChange={(event) => set({ [key]: event.target.value })} /></label>
          ))}
          <p className="admin-subtle text-xs m-0">Start a line with “- ” for a list. Put ** around words to make them bold. The price section is written from the numbers above.</p>
        </section>
        <section className="admin-card" aria-label="Preview"><ProposalPreview proposal={{ ...proposal, data }} /></section>
      </div>
    </div>
  );
}
