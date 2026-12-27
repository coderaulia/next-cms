'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { AdminLoading } from '@/components/admin/AdminLoading';
import { getServiceLabel } from '@/features/cms/servicePages';
import { money, showDate, statusLabels, validUntil } from '@/features/proposals/proposal';
import type { Proposal, ProposalStatus } from '@/features/proposals/types';

import { callAdmin } from './api';
import { ProposalStatusChip } from './ProposalStatusChip';

export function ProposalList() {
  const [list, setList] = useState<Proposal[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ProposalStatus>('all');

  useEffect(() => {
    void callAdmin<{ proposals: Proposal[] }>('proposals').then((answer) => (answer.ok ? setList(answer.proposals) : setError(answer.error)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!list) return <AdminLoading label="Loading proposals..." />;

  const today = new Date().toISOString().slice(0, 10);
  const needle = query.trim().toLowerCase();
  const shown = list.filter((item) =>
    (status === 'all' || item.status === status) &&
    `${item.refNo} ${item.data.clientName} ${item.data.title} ${getServiceLabel(item.service)}`.toLowerCase().includes(needle));

  return (
    <section className="admin-card">
      <div className="admin-inline-header flex-wrap gap-3 mb-4">
        <h2 className="m-0">Proposals</h2>
        <div className="flex flex-wrap items-center gap-3">
          <input type="search" aria-label="Search proposals" placeholder="Client, number or service" value={query} onChange={(event) => setQuery(event.target.value)} className="w-56" />
          <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="w-36">
            <option value="all">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Proposal</th><th>Service</th><th>Price</th><th>Valid until</th><th>Status</th></tr></thead>
          <tbody>
            {shown.map(({ id, refNo, service, locale, status: state, data }) => {
              const until = validUntil(data);
              return (
                <tr key={id}>
                  <td>
                    <Link href={`/admin/documents/${id}`} className="font-semibold text-blue-700 hover:underline">{data.clientName || data.title}</Link>
                    <span className="admin-subtle text-xs block mt-0.5">{refNo} · {locale === 'id' ? 'Indonesian' : 'English'}</span>
                  </td>
                  <td data-label="Service">{getServiceLabel(service)}</td>
                  <td data-label="Price">{data.price ? `${money(data.price, data.currency)}${data.monthly ? ' a month' : ''}` : 'Not set'}</td>
                  <td data-label="Valid until">{showDate(until, 'en')}{state === 'sent' && until < today ? <span className="admin-chip admin-chip-danger ml-2">Expired</span> : null}</td>
                  <td data-label="Status"><ProposalStatusChip status={state} /></td>
                </tr>
              );
            })}
            {shown.length === 0 ? (
              <tr><td colSpan={5} className="admin-subtle py-10 text-center">{list.length ? 'No proposals match.' : 'No proposals yet. Make one here, or from a lead in Contact Leads.'}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
