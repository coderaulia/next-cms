'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';

import { useWhatsApp } from '@/components/brand';
import { planOf } from '@/config/invitation-plans';
import { isInvitationDesign } from '@/config/invitation-designs';
import { editorCopy } from '@/content/invitationEditor';
import { invitationsCopy, startKey } from '@/content/invitations';
import { emptyInvitation, type Invitation, type InvitationCustomer, type InvitationData, type InvitationSummary } from '@/features/invitations/types';
import { validateInvitation } from '@/features/invitations/validators';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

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
      design: isInvitationDesign(design) ? design : emptyInvitation.design,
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
        <AccountForm resetToken={resetToken} onDone={(who) => { setResetToken(''); setError(''); setCustomer(who); }} />
      </>
    );
  }
  if (selected) return <Workspace key={selected} id={selected} onBack={() => go(null)} />;
  return <InvitationList customer={customer} open={go} onLogout={async () => { await call('/session', false, 'DELETE'); setCustomer(null); }} t={t} errors={errors} />;
}

function AccountForm({ resetToken, onDone }: { resetToken: string; onDone: (customer: InvitationCustomer) => void }) {
  const t = useCopy(invitationsCopy).account;
  const errors = useCopy(editorCopy).errors;
  const whatsApp = useWhatsApp();
  const [mode, setMode] = useState<'register' | 'login'>(() => (localStorage.getItem(startKey) || window.location.hash === '#new' ? 'register' : 'login'));
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key: keyof typeof form) => (value: string) => setForm((old) => ({ ...old, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const answer = await (resetToken
      ? call<{ customer: InvitationCustomer }>('/password', false, 'POST', { token: resetToken, password: form.password })
      : mode === 'register'
        ? call<{ customer: InvitationCustomer }>('/account', false, 'POST', form)
        : call<{ customer: InvitationCustomer }>('/session', false, 'POST', { email: form.email, password: form.password }));
    setBusy(false);
    if (answer.ok) onDone(answer.customer);
    else setError(answer.error === 'fields' ? t.fields : (errors[answer.error] ?? errors.server));
  };

  const register = mode === 'register' && !resetToken;
  return (
    <div className="iw iw-auth">
      <form className="iw-card iw-pad" onSubmit={submit}>
        <h2 className="b-h3">{resetToken ? t.reset : register ? t.register : t.login}</h2>
        {register ? <p>{t.registerText}</p> : null}
        {register ? <Field label={t.name} max={80} required autoComplete="name" value={form.name} onChange={set('name')} /> : null}
        {resetToken ? null : <Field label={t.email} type="email" max={200} required autoComplete="email" value={form.email} onChange={set('email')} />}
        {register ? <Field label={t.phone} hint={t.phoneHint} type="tel" max={24} required autoComplete="tel" placeholder="0812…" value={form.phone} onChange={set('phone')} /> : null}
        <Field
          label={t.password} type="password" max={200} required hint={register || resetToken ? t.passwordHint : undefined} minLength={register || resetToken ? 8 : undefined}
          autoComplete={register || resetToken ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')}
        />
        {error ? <p className="iw-error" role="alert">{error}</p> : null}
        <button className="iw-btn iw-btn--big" disabled={busy}>{busy ? t.busy : resetToken ? t.resetGo : register ? t.create : t.login}</button>
        {register ? <small>{t.agree[0]} <Link href="/terms">{t.agree[1]}</Link> {t.agree[2]} <Link href="/privacy-policy">{t.agree[3]}</Link>.</small> : null}
        {resetToken ? null : (
          <div className="iw-btns">
            <button type="button" className="iw-btn iw-btn--text" onClick={() => { setMode(register ? 'login' : 'register'); setError(''); }}>{register ? t.toLogin : t.toRegister}</button>
            {register ? null : <a className="iw-btn iw-btn--text" href={whatsApp(t.forgotMessage + form.email)} target="_blank" rel="noopener noreferrer">{t.forgot}</a>}
          </div>
        )}
      </form>
    </div>
  );
}

function InvitationList({ customer, open, onLogout, t, errors }: {
  customer: InvitationCustomer; open: (id: string) => void; onLogout: () => void; t: (typeof invitationsCopy)['en']['account']; errors: Record<string, string>;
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
    </div>
  );
}
