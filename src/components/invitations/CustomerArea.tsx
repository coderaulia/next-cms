'use client';

import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';

import { useWhatsApp } from '@/components/brand';
import { planOf } from '@/config/invitation-plans';
import { isOfferedDesign } from '@/config/invitation-designs';
import { editorCopy } from '@/content/invitationEditor';
import { formConsentCopy } from '@/content/legal/formConsent';
import { invitationsCopy, startKey } from '@/content/invitations';
import { emptyInvitation, type Invitation, type InvitationCustomer, type InvitationData, type InvitationSummary } from '@/features/invitations/types';
import { validateInvitation } from '@/features/invitations/validators';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';
import { ACCOUNT_CREATED_EVENT } from '@/lib/tagClient';

import { call } from './api';
import { Field } from './fields';
import { Workspace } from './Workspace';

import './workspace.css';

/** A new invitation, with the names and date from the public page if they were filled in there. */
function firstData(): { data: InvitationData; started: boolean } {
  try {
    const { bride = '', groom = '', date = '', design } = JSON.parse(localStorage.getItem(startKey) ?? '{}');
    const data = validateInvitation({
      ...emptyInvitation,
      design: isOfferedDesign(design) ? design : emptyInvitation.design,
      bride: { ...emptyInvitation.bride, short: bride },
      groom: { ...emptyInvitation.groom, short: groom },
      events: [{ ...emptyInvitation.events[0], date }]
    });
    if (data && (bride || groom || date)) return { data, started: true };
  } catch {
    // Nothing usable was kept.
  }
  return { data: emptyInvitation, started: false };
}

export function CustomerArea() {
  const t = useCopy(invitationsCopy).account;
  const errors = useCopy(editorCopy).errors;
  const selected = useSearchParams().get('i');
  const [customer, setCustomer] = useState<InvitationCustomer | null | undefined>(undefined);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // The part after # never reaches a server or its logs.
    const token = /^#reset=([\w-]+)$/.exec(window.location.hash)?.[1];
    if (token) window.history.replaceState(null, '', window.location.pathname);
    void call<{ customer: InvitationCustomer | null }>('/session', false).then((answer) => {
      if (token) setResetToken(token);
      if (!answer.ok) setError(answer.error);
      setCustomer(answer.ok ? answer.customer : null);
    });
  }, []);

  const go = (id: string | null) => {
    window.history.pushState(null, '', `${window.location.pathname}${id ? `?i=${id}` : ''}`);
    window.scrollTo(0, 0);
  };

  if (customer === undefined) return <div className="iw iw-loading" role="status">…</div>;
  if (!customer || resetToken) {
    return (
      <>
        {error ? <p className="iw-error" role="alert">{errors[error] ?? errors.server}</p> : null}
        <AccountForm resetToken={resetToken} onExpired={() => setResetToken('')} onDone={(who) => { setResetToken(''); setError(''); setCustomer(who); }} />
      </>
    );
  }
  if (selected) return <Workspace key={selected} id={selected} onBack={() => go(null)} />;
  return <InvitationList customer={customer} open={go} onLogout={async () => { await call('/session', false, 'DELETE'); setCustomer(null); }} onDeleted={() => setCustomer(null)} t={t} errors={errors} />;
}

function AccountForm({ resetToken, onExpired, onDone }: { resetToken: string; onExpired: () => void; onDone: (customer: InvitationCustomer) => void }) {
  const t = useCopy(invitationsCopy).account;
  const legal = useCopy(formConsentCopy);
  const errors = useCopy(editorCopy).errors;
  const whatsApp = useWhatsApp();
  const locale = useLocale();
  const [chosen, setMode] = useState<'register' | 'login' | 'forgot'>(() => (localStorage.getItem(startKey) || window.location.hash === '#new' ? 'register' : 'login'));
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [agree, setAgree] = useState(false);
  const [offers, setOffers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key: keyof typeof form) => (value: string) => setForm((old) => ({ ...old, [key]: value }));

  // What the answer to "forgot" was: nothing yet, sent, or we cannot send email.
  const [asked, setAsked] = useState<'' | 'sent' | 'mail'>('');
  const [expired, setExpired] = useState(false);
  const mode = resetToken ? 'reset' : chosen;
  const register = mode === 'register';
  const forgot = mode === 'forgot';
  const switchTo = (next: typeof chosen) => { setMode(next); setError(''); setAsked(''); };
  const askWhatsApp = whatsApp(t.forgotMessage + form.email);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    if (forgot) {
      const answer = await call('/password/forgot', false, 'POST', { email: form.email, locale });
      setBusy(false);
      if (answer.ok) setAsked('sent');
      else if (answer.error === 'mail') setAsked('mail');
      else setError(errors[answer.error] ?? errors.server);
      return;
    }
    const answer = await (resetToken
      ? call<{ customer: InvitationCustomer }>('/password', false, 'POST', { token: resetToken, password: form.password })
      : mode === 'register'
        ? call<{ customer: InvitationCustomer }>('/account', false, 'POST', { ...form, agree, offers })
        : call<{ customer: InvitationCustomer }>('/session', false, 'POST', { email: form.email, password: form.password }));
    setBusy(false);
    if (answer.ok) {
      if (register) window.dispatchEvent(new Event(ACCOUNT_CREATED_EVENT));
      onDone(answer.customer);
    } else {
      setExpired(answer.error === 'expired');
      setError(answer.error === 'fields' ? t.fields : (errors[answer.error] ?? errors.server));
    }
  };

  return (
    <div className="iw iw-auth">
      <form className="iw-card iw-pad" onSubmit={submit}>
        <h2 className="b-h3">{resetToken ? t.reset : forgot ? t.forgot : register ? t.register : t.login}</h2>
        {register ? <p>{t.registerText}</p> : null}
        {forgot ? <p>{t.forgotText}</p> : null}
        {register ? <Field label={t.name} max={80} required autoComplete="name" value={form.name} onChange={set('name')} /> : null}
        {resetToken ? null : <Field label={t.email} type="email" max={200} required autoComplete="email" value={form.email} onChange={set('email')} />}
        {register ? <Field label={t.phone} hint={t.phoneHint} type="tel" max={24} required autoComplete="tel" placeholder="0812…" value={form.phone} onChange={set('phone')} /> : null}
        {forgot ? null : (
          <Field
            label={t.password} type="password" max={200} required hint={register || resetToken ? t.passwordHint : undefined} minLength={register || resetToken ? 8 : undefined}
            autoComplete={register || resetToken ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')}
          />
        )}
        {asked ? <p className="iw-note" role="status">{asked === 'sent' ? t.forgotSent : t.forgotNoMail}</p> : null}
        {register ? (
          <>
            <label className="b-tick">
              <input type="checkbox" required checked={agree} onChange={(event) => setAgree(event.target.checked)} onInvalid={(event) => event.currentTarget.setCustomValidity(event.currentTarget.checked ? '' : legal.agreeFirst)} onInput={(event) => event.currentTarget.setCustomValidity('')} />
              <span>{legal.agree[0]} <Link href="/terms" target="_blank">{legal.agree[1]}</Link> {legal.agree[2]} <Link href="/privacy-policy" target="_blank">{legal.agree[3]}</Link>{legal.agree[4]}</span>
            </label>
            <label className="b-tick">
              <input type="checkbox" checked={offers} onChange={(event) => setOffers(event.target.checked)} />
              <span>{legal.offers}</span>
            </label>
          </>
        ) : null}
        {error ? <p className="iw-error" role="alert">{error}</p> : null}
        {asked === 'mail'
          ? <a className="iw-btn iw-btn--big" href={askWhatsApp} target="_blank" rel="noopener noreferrer">{t.forgotWhatsApp}</a>
          : <button className="iw-btn iw-btn--big" disabled={busy}>{busy ? t.busy : resetToken ? t.resetGo : forgot ? t.forgotGo : register ? t.create : t.login}</button>}
        {resetToken ? (
          expired ? <button type="button" className="iw-btn iw-btn--text" onClick={() => { switchTo('forgot'); onExpired(); }}>{t.forgot}</button> : null
        ) : forgot ? (
          <div className="iw-btns">
            <button type="button" className="iw-btn iw-btn--text" onClick={() => switchTo('login')}>{t.forgotBack}</button>
            {asked === 'mail' ? null : <a className="iw-btn iw-btn--text" href={askWhatsApp} target="_blank" rel="noopener noreferrer">{t.forgotWhatsApp}</a>}
          </div>
        ) : (
          <div className="iw-btns">
            <button type="button" className="iw-btn iw-btn--text" onClick={() => switchTo(register ? 'login' : 'register')}>{register ? t.toLogin : t.toRegister}</button>
            {register ? null : <button type="button" className="iw-btn iw-btn--text" onClick={() => switchTo('forgot')}>{t.forgot}</button>}
          </div>
        )}
      </form>
    </div>
  );
}

function InvitationList({ customer, open, onLogout, onDeleted, t, errors }: {
  customer: InvitationCustomer; open: (id: string) => void; onLogout: () => void; onDeleted: () => void; t: (typeof invitationsCopy)['en']['account']; errors: Record<string, string>;
}) {
  const words = useCopy(editorCopy);
  const [list, setList] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const began = useRef(false);

  const create = async () => {
    setBusy(true);
    setError('');
    const answer = await call<{ invitation: Invitation }>('', false, 'POST', { data: firstData().data });
    setBusy(false);
    if (answer.ok) {
      localStorage.removeItem(startKey);
      open(answer.invitation.id);
    } else setError(answer.error);
  };

  useEffect(() => {
    if (began.current) return;
    began.current = true;
    void call<{ invitations: InvitationSummary[] }>('', false).then((answer) => {
      if (!answer.ok) return setError(answer.error);
      setList(answer.invitations);
      // Someone who typed their names on the public page goes straight on to filling in.
      if (firstData().started) void create();
    });
    // Once, when the list opens.
  }, []);

  return (
    <div className="iw">
      <div className="iw-top">
        <h1 className="b-h2">{t.heading}</h1>
        <p>{t.hello(customer.name)} <button type="button" className="iw-btn iw-btn--text" onClick={onLogout}>{t.logout}</button></p>
      </div>
      {error ? <p className="iw-error" role="alert">{errors[error] ?? errors.server}</p> : null}
      {list?.length === 0 ? <p>{t.none}</p> : null}
      <div className="iw-list">
        {list?.map((item) => (
          <button key={item.id} type="button" className="iw-open" onClick={() => open(item.id)}>
            <span className={`iw-status is-${item.status}`}>{words.status[item.status]}</span>
            <strong>{item.title}</strong>
            <span className="iw-count">{[item.date, planOf(item.plan).name, t.guests(item.guests)].filter(Boolean).join(', ')}</span>
          </button>
        ))}
      </div>
      {list ? <button type="button" className="iw-btn iw-btn--big" style={{ alignSelf: 'flex-start' }} disabled={busy} onClick={create}><Plus size={20} aria-hidden="true" /> {t.create2}</button> : null}
      {list ? <DeleteAccount t={t} errors={errors} onDeleted={onDeleted} /> : null}
    </div>
  );
}

function DeleteAccount({ onDeleted, t, errors }: { onDeleted: () => void; t: (typeof invitationsCopy)['en']['account']; errors: Record<string, string> }) {
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const answer = await call('/account', false, 'DELETE', { password });
    setBusy(false);
    if (answer.ok) onDeleted();
    else setError(answer.error === 'password' ? t.deleteWrong : (errors[answer.error] ?? errors.server));
  };

  if (!asking) return <button type="button" className="iw-btn iw-btn--text" style={{ alignSelf: 'flex-start' }} onClick={() => setAsking(true)}>{t.deleteAccount}</button>;
  return (
    <form className="iw-card iw-pad" style={{ maxWidth: 480 }} onSubmit={remove}>
      <h2 className="b-h4">{t.deleteAccount}</h2>
      <p>{t.deleteText}</p>
      <Field label={t.password} type="password" max={200} required autoComplete="current-password" value={password} onChange={setPassword} />
      {error ? <p className="iw-error" role="alert">{error}</p> : null}
      <div className="iw-btns">
        <button className="iw-btn iw-btn--soft iw-error" disabled={busy}>{busy ? t.busy : t.deleteGo}</button>
        <button type="button" className="iw-btn iw-btn--text" onClick={() => { setAsking(false); setPassword(''); setError(''); }}>{t.deleteKeep}</button>
      </div>
    </form>
  );
}
