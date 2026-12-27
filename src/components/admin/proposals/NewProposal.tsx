'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import { serviceOfLead } from '@/features/cms/leads';
import type { ContactSubmission } from '@/features/cms/types';
import type { Proposal, ProposalLocale, ServiceOption } from '@/features/proposals/types';

import { callAdmin } from './api';

export function NewProposal({ leadId }: { leadId: string | null }) {
  const router = useRouter();
  const [services, setServices] = useState<ServiceOption[] | null>(null);
  const [lead, setLead] = useState<ContactSubmission | null>(null);
  const [service, setService] = useState('');
  const [plan, setPlan] = useState('');
  const [locale, setLocale] = useState<ProposalLocale>('id');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const [options, leads] = await Promise.all([
        callAdmin<{ services: ServiceOption[] }>('proposals/settings'),
        leadId ? callAdmin<{ submissions: ContactSubmission[] }>('contact-submissions') : null
      ]);
      if (!options.ok) return setError(options.error);
      if (leads && !leads.ok) return setError(leads.error);
      const found = leads?.submissions.find(({ id }) => id === leadId) ?? null;
      if (leadId && !found) return setError('This lead no longer exists.');
      const wanted = found ? serviceOfLead(found.serviceCategory) : null;
      const first = options.services.find(({ id }) => id === wanted?.service) ?? options.services[0];
      setLead(found);
      setServices(options.services);
      setService(first?.id ?? '');
      setPlan(first?.plans.id.find(({ id }) => id === wanted?.plan)?.id ?? first?.plans.id[0]?.id ?? '');
    })();
  }, [leadId]);

  if (!services) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading plans..." />;
  const plans = services.find(({ id }) => id === service)?.plans;

  const create = async () => {
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ proposal: Proposal }>('proposals', 'POST', { service, plan, locale, leadId });
    if (answer.ok) return router.push(`/admin/documents/${answer.proposal.id}`);
    setBusy(false);
    setError(answer.error);
  };

  return (
    <div className="admin-form-wrap" style={{ maxWidth: 640 }}>
      <section className="admin-card admin-form-wrap">
        {lead ? (
          <div>
            <p className="m-0"><strong>For {lead.name}{lead.company ? `, ${lead.company}` : ''}</strong></p>
            <p className="admin-subtle text-xs mt-1">Asked for: {lead.serviceCategory}</p>
            {lead.projectOverview ? <p className="admin-subtle text-xs mt-1 whitespace-pre-line line-clamp-6">{lead.projectOverview}</p> : null}
          </div>
        ) : <p className="admin-subtle m-0">Not linked to a lead. To link it, use “Create proposal” in Contact Leads.</p>}
        <label>
          Language
          <select value={locale} onChange={(event) => setLocale(event.target.value as ProposalLocale)}>
            <option value="id">Indonesian (rupiah)</option>
            <option value="en">English (dollars)</option>
          </select>
        </label>
        <label>
          Service
          <select value={service} onChange={(event) => {
            setService(event.target.value);
            setPlan(services.find(({ id }) => id === event.target.value)?.plans.id[0]?.id ?? '');
          }}>
            {services.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label>
          Plan
          <select value={plan} onChange={(event) => setPlan(event.target.value)}>
            {plans?.[locale].map(({ id, name, priceText }) => <option key={id} value={id}>{name}: {priceText || 'custom quote'}</option>)}
          </select>
        </label>
        <p className="admin-subtle text-xs m-0">Plans and prices come from your service pages. They are starting prices: set the final one in the proposal.</p>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <div><AdminActionButton variant="primary" disabled={busy || !plan} onClick={create}>{busy ? 'Creating...' : 'Create proposal'}</AdminActionButton></div>
      </section>
    </div>
  );
}
