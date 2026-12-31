'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, FileSignature, Inbox, ListChecks, Search, Sparkles } from 'lucide-react';
import { csrfFetch } from '@/lib/clientCsrf';

import { AdminShell } from '@/components/AdminShell';
import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AddLead } from '@/components/admin/AddLead';
import { LeadNotes } from '@/components/admin/LeadNotes';
import { LeadContact } from '@/components/admin/leads/LeadContact';
import { LeadNote } from '@/components/admin/leads/LeadNote';
import { exportWidths, leadRows } from '@/components/admin/leads/exportRows';
import { ProposalStatusChip } from '@/components/admin/proposals/ProposalStatusChip';
import { callAdmin } from '@/components/admin/proposals/api';
import type { Checklist } from '@/features/sops/sop';
import { leadStatuses, needsFollowUp } from '@/features/cms/leads';
import { downloadXlsx } from '@/lib/xlsx';
import type { LeadProposal } from '@/features/proposals/store';
import type { LeadChecklist } from '@/features/sops/store';
import type { ContactSubmission, ContactSubmissionStatus } from '@/features/cms/types';
import type { LeadDetails } from '@/features/privacy/store';
import { AdminLoading } from '@/components/admin/AdminLoading';

type Lead = ContactSubmission & { lead?: LeadDetails | null; proposals?: LeadProposal[]; checklists?: LeadChecklist[] };

type ContactSubmissionsResponse = {
  submissions: Lead[];
};

const statuses = Object.keys(leadStatuses) as ContactSubmissionStatus[];
const statusLooks: Record<ContactSubmissionStatus, string> = {
  new: 'bg-blue-50 text-blue-700 border border-blue-200',
  in_review: 'bg-amber-50 text-amber-700 border border-amber-200',
  proposal_sent: 'bg-violet-50 text-violet-700 border border-violet-200',
  won: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  lost: 'bg-rose-50 text-rose-700 border border-rose-200',
  closed: 'bg-slate-100 text-slate-600 border border-slate-200'
};

const withChecklist = (list: LeadChecklist[] = [], added: LeadChecklist | null) =>
  added && !list.some(({ id }) => id === added.id) ? [added, ...list] : list;

function ContactSubmissionsManager({ mayEdit, mayMail }: { mayEdit: boolean; mayMail: boolean }) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Lead[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContactSubmissionStatus>('all');
  const [followUpOnly, setFollowUpOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState('');
  const [adding, setAdding] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    const response = await csrfFetch('/api/admin/contact-submissions');
    if (!response.ok) {
      setLoading(false);
      setError('Failed to load contact submissions.');
      return;
    }

    const payload = (await response.json()) as ContactSubmissionsResponse;
    setSubmissions(payload.submissions);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return submissions.filter((submission) => {
      if (statusFilter !== 'all' && submission.status !== statusFilter) return false;
      if (followUpOnly && !needsFollowUp(submission)) return false;
      if (!needle) return true;
      const haystack = `${submission.name} ${submission.company} ${submission.email} ${submission.phone} ${submission.serviceCategory} ${submission.projectOverview} ${submission.note}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, statusFilter, followUpOnly, submissions]);

  const followUps = submissions.filter((submission) => needsFollowUp(submission)).length;

  const metrics = useMemo(
    () => ({
      total: submissions.length,
      fresh: submissions.filter((submission) => submission.status === 'new').length,
      inReview: submissions.filter((submission) => submission.status === 'in_review').length
    }),
    [submissions]
  );

  /** Saves a change to one lead. Returns why it failed, or nothing. */
  const save = async (id: string, changes: Record<string, unknown>) => {
    const answer = await callAdmin<{ submission: ContactSubmission; checklist: LeadChecklist | null }>(`contact-submissions/${id}`, 'PATCH', changes);
    if (!answer.ok) return answer.error;
    setSubmissions((current) =>
      current.map((submission) => (submission.id === id ? { ...submission, ...answer.submission, checklists: withChecklist(submission.checklists, answer.checklist) } : submission))
    );
    return '';
  };

  const updateStatus = async (id: string, status: ContactSubmissionStatus) => {
    setSavingId(id);
    setError('');
    const failed = await save(id, { status });
    setSavingId('');
    if (failed) setError('Failed to update submission status.');
  };

  const exportLeads = () => {
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
    downloadXlsx(`leads-${date}`, 'Leads', leadRows(filtered), exportWidths);
    // Only the count is logged, and the file does not wait for it.
    void callAdmin('contact-submissions/export', 'POST', { count: filtered.length });
  };

  const startChecklist = async (id: string) => {
    setSavingId(id);
    setError('');
    const answer = await callAdmin<{ checklist: Checklist }>('checklists', 'POST', { leadId: id });
    setSavingId('');
    if (!answer.ok) return setError(answer.error);
    router.push(`/admin/sops/checklist/${answer.checklist.id}`);
  };

  const remove = async ({ id, name, proposals, checklists }: Lead) => {
    const too = [
      proposals?.length ? ` Its proposals go too: ${proposals.map(({ refNo }) => refNo).join(', ')}.` : '',
      checklists?.length ? ' Its checklists go too.' : ''
    ].join('');
    if (!window.confirm(`Delete the lead ${name} for good?${too}`)) return;
    setError('');
    const response = await csrfFetch(`/api/admin/contact-submissions/${id}`, { method: 'DELETE' });
    if (!response.ok) setError(response.status === 403 ? 'Your role cannot delete messages.' : 'The message could not be deleted.');
    else setSubmissions((current) => current.filter((submission) => submission.id !== id));
  };

  if (loading) return <AdminLoading label="Loading contact submissions..." />;

  return (
    <div className="admin-form-wrap">
      {/* KPI Cards with lucide icons */}
      <section className="admin-kpi-grid admin-kpi-grid--short">
        <article className="admin-card flex items-center justify-between p-5">
          <div>
            <p className="admin-kpi-label flex items-center gap-1.5 font-medium text-slate-600">
              <Inbox className="w-4 h-4 text-slate-500" />
              <span>Total leads</span>
            </p>
            <p className="admin-kpi-value text-slate-900">{metrics.total}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600">
            <Inbox className="w-5 h-5" />
          </div>
        </article>

        <article className="admin-card flex items-center justify-between p-5">
          <div>
            <p className="admin-kpi-label flex items-center gap-1.5 font-medium text-blue-700">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>New leads</span>
            </p>
            <p className="admin-kpi-value text-blue-600">{metrics.fresh}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Sparkles className="w-5 h-5" />
          </div>
        </article>

        <article className="admin-card flex items-center justify-between p-5">
          <div>
            <p className="admin-kpi-label flex items-center gap-1.5 font-medium text-amber-700">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>In review</span>
            </p>
            <p className="admin-kpi-value text-amber-600">{metrics.inReview}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </article>
      </section>

      {/* Main Table Card */}
      <section className="admin-card">
        <div className="admin-inline-header flex-wrap gap-3 mb-4">
          <div>
            <h2 className="m-0 text-lg font-bold text-slate-900">Lead inbox</h2>
            <p className="admin-subtle text-xs mt-0.5">From the contact form, or added by you from WhatsApp or a call.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search leads..."
                className="pl-9 text-xs py-2 w-56"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'all' | ContactSubmissionStatus)}
              className="text-xs py-2 w-36"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {leadStatuses[status]}
                </option>
              ))}
            </select>
            <AdminActionButton size="sm" aria-pressed={followUpOnly} variant={followUpOnly ? 'primary' : 'secondary'} title="Open leads not contacted in the last 3 days" onClick={() => setFollowUpOnly(!followUpOnly)}>
              Needs follow-up ({followUps})
            </AdminActionButton>
            <AdminActionButton size="sm" disabled={!filtered.length} title="Downloads the leads shown below, with search and filters applied" onClick={exportLeads}>
              Export to spreadsheet ({filtered.length} {filtered.length === 1 ? 'row' : 'rows'})
            </AdminActionButton>
            {mayEdit ? <AdminActionButton variant="primary" size="sm" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add lead</AdminActionButton> : null}
          </div>
        </div>

        {adding ? (
          <AddLead
            onCancel={() => setAdding(false)}
            onAdded={(submission) => {
              setSubmissions((current) => [submission, ...current]);
              setAdding(false);
            }}
          />
        ) : null}

        {error ? <p className="error text-sm text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-lg mb-3">{error}</p> : null}

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Service</th>
                <th>Brief</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((submission) => {
                const statusChipClass = statusLooks[submission.status];

                return (
                  <tr key={submission.id}>
                    <td>
                      <strong className="text-slate-900">{submission.name}</strong>
                      {submission.company ? (
                        <span className="admin-subtle text-xs block mt-0.5">{submission.company}</span>
                      ) : null}
                      <LeadContact lead={submission} mayEdit={mayEdit} mayMail={mayMail} save={(changes) => save(submission.id, changes)} />
                    </td>
                    <td data-label="Service" className="text-slate-700 text-sm font-medium">
                      {submission.serviceCategory || 'General Inquiry'}
                    </td>
                    <td data-label="Brief" className="max-w-md">
                      <p className="admin-subtle text-xs line-clamp-3 m-0 leading-relaxed">
                        {submission.projectOverview}
                      </p>
                      <div className="mt-2"><LeadNotes lead={submission.lead} /></div>
                      <LeadNote note={submission.note} mayEdit={mayEdit} save={(note) => save(submission.id, { note })} />
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        {submission.proposals?.map(({ id, refNo, status }) => (
                          <Link key={id} href={`/admin/documents/${id}`} className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline">
                            {refNo} <ProposalStatusChip status={status} />
                          </Link>
                        ))}
                        {submission.checklists?.map(({ id, title, done, total }) => (
                          <Link key={id} href={`/admin/sops/checklist/${id}`} className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline">
                            <ListChecks className="w-3 h-3" /> {title}: {done} of {total} steps
                          </Link>
                        ))}
                        {mayEdit && submission.status === 'won' && !submission.checklists?.length ? (
                          <button type="button" disabled={savingId === submission.id} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline" onClick={() => startChecklist(submission.id)}>
                            <ListChecks className="w-3 h-3" /> Start project checklist
                          </button>
                        ) : null}
                        {mayEdit ? (
                          <Link href={`/admin/documents/new?lead=${submission.id}`} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
                            <FileSignature className="w-3 h-3" /> Create proposal
                          </Link>
                        ) : null}
                      </div>
                    </td>
                    <td data-label="Date" className="text-slate-600 text-xs whitespace-nowrap">
                      {new Date(submission.createdAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td data-label="Status">
                      <div className="flex flex-col gap-1.5 min-w-[130px]">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full w-fit ${statusChipClass}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                          {leadStatuses[submission.status]}
                        </span>
                        <select
                          value={submission.status}
                          disabled={savingId === submission.id}
                          onChange={(event) => updateStatus(submission.id, event.target.value as ContactSubmissionStatus)}
                          className="text-[11px] py-1 px-2 border border-slate-200 rounded-lg bg-white"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              Mark as {leadStatuses[status].toLowerCase()}
                            </option>
                          ))}
                        </select>
                        <button type="button" className="text-[11px] text-rose-700 underline text-left w-fit !p-0 !min-h-0" onClick={() => remove(submission)}>
                          Delete lead
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-subtle py-10 text-center">
                    No submissions found matching the current filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminContactSubmissionsPage() {
  return (
    <AdminShell title="Contact Leads" description="Review and triage incoming consultation requests.">
      {(user) => <ContactSubmissionsManager mayEdit={user.permissions.includes('content:edit')} mayMail={user.permissions.includes('mail:manage')} />}
    </AdminShell>
  );
}

