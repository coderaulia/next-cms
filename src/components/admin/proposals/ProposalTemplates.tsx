'use client';

import { useEffect, useState } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { AdminLoading } from '@/components/admin/AdminLoading';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { getServiceLabel, serviceDetailPageIds } from '@/features/cms/servicePages';
import type { ProposalLocale, ProposalRules, ProposalSettings, ProposalText, Tax } from '@/features/proposals/types';
import { longAgreement } from '@/features/proposals/validators';

import { callAdmin } from './api';
import { SplitField } from './SplitField';
import { TaxOptions } from './TaxOptions';

const fields: Array<[keyof ProposalText, string, number]> = [
  ['title', 'Title', 1],
  ['summary', 'Summary', 4],
  ['excluded', 'Not included, one per line', 5],
  ['needs', 'What we need from the client, one per line', 5],
  ['timeline', 'Timeline', 3]
];

export function ProposalTemplates({ user }: { user: AdminSessionUser }) {
  const [settings, setSettings] = useState<ProposalSettings | null>(null);
  const [service, setService] = useState(serviceDetailPageIds[0]);
  const [locale, setLocale] = useState<ProposalLocale>('id');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void callAdmin<{ settings: ProposalSettings }>('proposals/settings').then((answer) => (answer.ok ? setSettings(answer.settings) : setError(answer.error)));
  }, []);
  if (!settings) return error ? <p className="error" role="alert">{error}</p> : <AdminLoading label="Loading templates..." />;

  const locked = !user.permissions.includes('settings:edit');
  const { rules, about, agreement, templates } = settings;
  const change = (next: Partial<ProposalSettings>) => {
    setNotice('');
    setSettings({ ...settings, ...next });
  };
  const setRule = (next: Partial<ProposalRules>) => change({ rules: { ...rules, ...next } });
  const setText = (key: keyof ProposalText, value: string) =>
    change({ templates: { ...templates, [service]: { ...templates[service], [locale]: { ...templates[service][locale], [key]: value } } } });

  const save = async () => {
    setBusy(true);
    setError('');
    const answer = await callAdmin<{ settings: ProposalSettings }>('proposals/settings', 'PUT', settings);
    setBusy(false);
    if (!answer.ok) return setError(answer.error);
    setSettings(answer.settings);
    setNotice('Saved. New proposals use this; the ones you already made stay as they are.');
  };

  const number = (key: Exclude<keyof ProposalRules, 'split' | 'largeSplit' | 'tax'>, label: string, min = 0) => (
    <label>{label}<input type="number" min={min} step={1} value={rules[key]} disabled={locked} onChange={(event) => setRule({ [key]: Number(event.target.value) })} /></label>
  );

  return (
    <div className="admin-form-wrap" style={{ maxWidth: 860 }}>
      <section className="admin-card admin-form-wrap">
        <h2 className="m-0">Terms</h2>
        <div className="admin-grid-2">
          <SplitField label="Payments in percent" value={rules.split} disabled={locked} onChange={(split) => setRule({ split })} />
          <SplitField label="Payments for a large project" value={rules.largeSplit} disabled={locked} onChange={(largeSplit) => setRule({ largeSplit })} />
          {number('largeIdr', 'Large from, in rupiah', 1)}
          {number('largeUsd', 'Large from, in dollars', 1)}
          {number('revisions', 'Rounds of revisions')}
          {number('fixDays', 'Free fixes, in days')}
          {number('validDays', 'Valid for, in days', 1)}
          <label>
            Tax
            <select value={rules.tax} disabled={locked} onChange={(event) => setRule({ tax: Number(event.target.value) as Tax })}><TaxOptions /></select>
          </label>
        </div>
        <p className="admin-subtle text-xs m-0">Marketing videos never get more than 1 round, because the service page says so. A monthly plan is paid before each month starts.</p>
      </section>

      <section className="admin-card admin-form-wrap">
        <h2 className="m-0">Texts</h2>
        <div className="admin-grid-2">
          <label>
            Service
            <select value={service} onChange={(event) => setService(event.target.value as typeof service)}>
              {serviceDetailPageIds.map((id) => <option key={id} value={id}>{getServiceLabel(id)}</option>)}
            </select>
          </label>
          <label>
            Language
            <select value={locale} onChange={(event) => setLocale(event.target.value as ProposalLocale)}>
              <option value="id">Indonesian</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        {fields.map(([key, label, rows]) => (
          <label key={key}>{label}<textarea rows={rows} value={templates[service][locale][key]} maxLength={8000} disabled={locked} onChange={(event) => setText(key, event.target.value)} /></label>
        ))}
        <label>About us, in every proposal in this language<textarea rows={6} value={about[locale]} maxLength={8000} disabled={locked} onChange={(event) => change({ about: { ...about, [locale]: event.target.value } })} /></label>
        <p className="admin-subtle text-xs m-0">
          {'{client}'} and {'{plan}'} are filled in for you. Words in [square brackets] have to be replaced before a proposal can be sent. Empty a field and save to get our first text back.
          The steps, the plans and their prices come from the service pages.
        </p>
      </section>

      <section className="admin-card admin-form-wrap">
        <h2 className="m-0">Agreement, {locale === 'id' ? 'Indonesian' : 'English'}</h2>
        <label>Text of the agreement<textarea rows={24} value={agreement[locale]} maxLength={longAgreement} disabled={locked} onChange={(event) => change({ agreement: { ...agreement, [locale]: event.target.value } })} /></label>
        <p className="admin-subtle text-xs m-0">
          Choose the language above. Every client gets the Indonesian text, because the law requires it; an English proposal adds the English text. Change both together.
          Words in {'{curly brackets}'} are filled in from the proposal. Let a lawyer read it once, and again after you change a rule.
        </p>
      </section>

      {error ? <p className="error" role="alert">{error}</p> : null}
      <p className="admin-subtle text-sm m-0" role="status">{locked ? 'Only an admin can change this.' : notice}</p>
      {locked ? null : <div><AdminActionButton variant="primary" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save'}</AdminActionButton></div>}
    </div>
  );
}
