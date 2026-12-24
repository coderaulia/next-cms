'use client';

import { useLocale } from 'next-intl';
import { useRef, useState, type FormEvent } from 'react';

import { Action, useWhatsApp } from '@/components/brand';
import { serviceDetailCopy } from '@/content/serviceDetail';
import { useCopy } from '@/i18n/pageCopy';
import type { DomainResult } from '@/services/domainCheck';

type Check = { state: 'idle' | 'checking' | 'invalid' | 'failed' } | { state: 'done'; results: DomainResult[] };

function useDomainCheck() {
  const [check, setCheck] = useState<Check>({ state: 'idle' });
  const [picked, setPicked] = useState('');
  const latest = useRef(0);

  const reset = () => {
    latest.current += 1;
    setCheck({ state: 'idle' });
    setPicked('');
  };
  const run = async (name: string) => {
    const turn = (latest.current += 1);
    if (!name.trim()) return setCheck({ state: 'invalid' });
    setPicked('');
    setCheck({ state: 'checking' });
    let next: Check;
    try {
      const response = await fetch(`/api/domain-check?name=${encodeURIComponent(name)}`);
      if (response.ok) next = { state: 'done', results: ((await response.json()) as { results: DomainResult[] }).results };
      else next = { state: response.status === 400 ? 'invalid' : 'failed' };
    } catch {
      next = { state: 'failed' };
    }
    // The visitor may have typed another name in the meantime.
    if (turn !== latest.current) return;
    setCheck(next);
    if (next.state === 'done') setPicked(next.results.find((item) => item.status === 'free')?.domain ?? '');
  };
  return { check, picked, setPicked, reset, run };
}

/** What the registries say about a business name: free, taken (since when, until when, where), or no answer. */
function Results({ check, picked, onPick }: { check: Check; picked: string; onPick: (domain: string) => void }) {
  const t = useCopy(serviceDetailCopy).domain;
  const locale = useLocale();
  const month = (date: string) =>
    new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));
  const about = ({ since, until, registrar }: DomainResult) =>
    [since && t.since(month(since)), until && t.until(month(until)), registrar && t.at(registrar)].filter(Boolean).join(', ');

  return (
    <div aria-live="polite" className="dc-out">
      {check.state === 'checking' ? <p>{t.checking}</p> : null}
      {check.state === 'invalid' ? <p>{t.invalid}</p> : null}
      {check.state === 'failed' ? <p>{t.failed}</p> : null}
      {check.state === 'done' ? (
        <>
          <ul className="b-plain dc-list">
            {check.results.map((item) => (
              <li key={item.domain} data-status={item.status}>
                <div>
                  <strong>{item.domain}</strong>
                  <span>
                    {t[item.status]}
                    {item.status === 'taken' && about(item) ? <small>{about(item)}</small> : null}
                    {item.status === 'free' && item.domain.endsWith('.co.id') ? <small>{t.papers}</small> : null}
                  </span>
                </div>
                {item.status === 'taken' ? null : (
                  <button type="button" className="b-pill" aria-pressed={item.domain === picked} onClick={() => onPick(item.domain)}>
                    {item.domain === picked ? t.chosen : t.choose}
                    <span className="sr-only"> {item.domain}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
          {check.results.every((item) => item.status === 'taken') ? <p>{t.allTaken}</p> : null}
          <p className="b-note">{t.note}</p>
        </>
      ) : null}
    </div>
  );
}

type FieldProps = { label: string; name: string; busy: boolean; onName: (name: string) => void; onSubmit: () => void };

function Field({ label, name, busy, onName, onSubmit }: FieldProps) {
  const t = useCopy(serviceDetailCopy).domain;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form className="dc-form" onSubmit={submit} role="search">
      <label className="b-field">
        <span className="b-h3">{label}</span>
        <input
          className="b-input"
          type="text"
          value={name}
          maxLength={60}
          placeholder="Toko Sinar"
          autoComplete="organization"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          onChange={(event) => onName(event.target.value)}
        />
      </label>
      <button type="submit" className="b-btn" aria-disabled={busy}>
        {t.check}
      </button>
    </form>
  );
}

/** Hero of the business email page: the visitor's name as an address, and whether its domain is still free. */
export function EmailDomain() {
  const whatsApp = useWhatsApp();
  const copy = useCopy(serviceDetailCopy);
  const t = copy.email;
  const [name, setName] = useState('');
  const { check, picked, setPicked, reset, run } = useDomainCheck();
  const label =
    name
      .toLowerCase()
      .replace(/^\s*(pt|cv)\.?\s+/, '')
      .replace(/^\s*(https?:\/\/)?(www\.)?([a-z0-9-]+)\.(com|net|org|((co|or|web|my|biz)\.)?id)\b.*$/, '$3')
      .normalize('NFD')
      .replace(/[^a-z0-9-]/g, '')
      .slice(0, 30) || 'tokosinar';
  const domain = picked || `${label}.com`;
  return (
    <div className="b-card sv-ask" data-tone="white">
      <Field
        label={t.label}
        name={name}
        busy={check.state === 'checking'}
        onName={(value) => {
          setName(value);
          reset();
        }}
        onSubmit={() => run(name)}
      />
      <div className="b-well sv-names">
        <s>{label}@gmail.com</s>
        <span>
          {t.hello}@{domain}
        </span>
        <span>sales@{domain}</span>
      </div>
      {check.state === 'idle' ? <p className="b-note">{t.note}</p> : null}
      <Results check={check} picked={picked} onPick={setPicked} />
      <Action href={whatsApp(picked ? t.domainMessage(picked) : t.message(name.trim()))} track="Email name">
        {t.ask}
      </Action>
    </div>
  );
}

/** Section of the website page, after the templates. */
export function WebsiteDomain() {
  const whatsApp = useWhatsApp();
  const t = useCopy(serviceDetailCopy).domain;
  const [name, setName] = useState('');
  const { check, picked, setPicked, reset, run } = useDomainCheck();
  return (
    <section className="b-sec" data-tone="pink" id="domain">
      <div className="b-two">
        <div className="b-col">
          <h2 className="b-h2--big">{t.heading}</h2>
          <p className="b-lead">{t.lead}</p>
        </div>
        <div className="b-card sv-ask" data-tone="white">
          <Field
            label={t.label}
            name={name}
            busy={check.state === 'checking'}
            onName={(value) => {
              setName(value);
              reset();
            }}
            onSubmit={() => run(name)}
          />
          <Results check={check} picked={picked} onPick={setPicked} />
          {check.state === 'done' || check.state === 'failed' ? (
            <Action href={whatsApp(t.message(picked || name.trim()))} track="Website domain">
              {picked ? t.ask : t.askOther}
            </Action>
          ) : null}
        </div>
      </div>
    </section>
  );
}
