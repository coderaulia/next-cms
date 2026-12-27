'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AdminShell } from '@/components/AdminShell';
import { AdminLoading } from '@/components/admin/AdminLoading';
import { call } from '@/components/invitations/api';
import { planOf, rupiah } from '@/config/invitation-plans';
import { editorCopy } from '@/content/invitationEditor';
import { emptyInvitation, orderCode, type Invitation, type InvitationStatus, type InvitationSummary } from '@/features/invitations/types';

import '@/components/invitations/workspace.css';

const t = editorCopy.en;
const filters = ['waiting', 'live', 'draft', 'all'] as const;
const labels: Record<(typeof filters)[number], string> = { ...t.status, all: 'All' };

const amountOf = (item: InvitationSummary) => planOf(item.plan).price + item.digits;

export default function InvitationsPage() {
  const router = useRouter();
  const [list, setList] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<(typeof filters)[number] | null>(null);

  useEffect(() => {
    void call<{ invitations: InvitationSummary[] }>('', true).then((answer) => (answer.ok ? setList(answer.invitations) : setError(answer.error)));
  }, []);
  const create = async () => {
    const answer = await call<{ invitation: Invitation }>('', true, 'POST', { data: emptyInvitation });
    if (answer.ok) router.push(`/admin/invitations/${answer.invitation.id}`);
    else setError(answer.error);
  };

  const count = (status: InvitationStatus) => list?.filter((item) => item.status === status).length ?? 0;
  const filter = picked ?? (count('waiting') ? 'waiting' : 'all');
  const needle = query.trim().toLowerCase();
  const shown = list?.filter((item) =>
    (filter === 'all' || item.status === filter) &&
    [item.title, orderCode(item.id), amountOf(item), rupiah(amountOf(item)), item.customer?.name, item.customer?.email, item.customer?.phone].join(' ').toLowerCase().includes(needle));

  return (
    <AdminShell title="Invitations" description="Wedding invitations made by customers or by you. Publish one after its payment has arrived.">
      {() => (
      <div className="iw">
        {error ? <p className="iw-error" role="alert">{error === 'unavailable' ? 'Invitations need a database (DATABASE_URL).' : (t.errors[error] ?? t.errors.server)}</p> : null}
        <input type="search" className="iw-input" aria-label="Search" placeholder="Name, order code, amount, email or phone" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="iw-chips">
          {filters.map((name) => (
            <button key={name} type="button" className="iw-chip" aria-pressed={filter === name} onClick={() => setPicked(name)}>{labels[name]} {name === 'all' ? (list?.length ?? 0) : count(name)}</button>
          ))}
        </div>
        {!list && !error ? <AdminLoading /> : null}
        {shown?.length === 0 ? <p>No invitations here.</p> : null}
        <div className="iw-list">
          {shown?.map((item) => (
            <Link key={item.id} className="iw-open" href={`/admin/invitations/${item.id}`}>
              <span className={`iw-status is-${item.status}`}>{t.status[item.status]}</span>
              <strong>{item.title}</strong>
              <span className="iw-count">
                {orderCode(item.id)}, {planOf(item.plan).name}, {rupiah(amountOf(item))}<br />
                {item.customer ? `${item.customer.name}, ${item.customer.email}` : 'Made in the admin'}<br />
                {item.date || 'No date yet'}, {item.guests} guests, {item.coming} people coming
              </span>
            </Link>
          ))}
        </div>
        <button type="button" className="iw-btn iw-btn--soft" style={{ alignSelf: 'flex-start' }} onClick={create}>Make one for a customer</button>
      </div>
      )}
    </AdminShell>
  );
}
