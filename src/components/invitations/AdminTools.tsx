'use client';

import { useState } from 'react';

import { planOf, rupiah } from '@/config/invitation-plans';
import { editorCopy } from '@/content/invitationEditor';
import { LeadNotes } from '@/components/admin/LeadNotes';
import { orderCode } from '@/features/invitations/types';

import { call } from './api';
import type { AdminTools as Tools } from './Workspace';

const t = editorCopy.en;

/** The admin's part of the editor: publish after payment, how long it stays online, and the customer's account. */
export function AdminTools({ invitation, customer, lead, lastDay, update }: Tools) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [blocked, setBlocked] = useState(customer?.blocked ?? false);
  const [resetLink, setResetLink] = useState('');
  const plan = planOf(invitation.plan);
  const live = invitation.status === 'live';

  const run = async (body: object) => {
    setBusy(true);
    const problem = await update(body);
    setMessage(problem ? (t.errors[problem] ?? t.errors.server) : '');
    setBusy(false);
  };
  const publish = () => {
    if (window.confirm(`Has ${rupiah(plan.price)} for ${plan.name} been paid? The invitation goes online now.`)) void run({ status: 'live' });
  };
  const account = async (body: object) => {
    const answer = await call<{ token?: string; customer?: { blocked: boolean } }>(`/customers/${customer!.id}`, true, 'POST', body);
    if (!answer.ok) return setMessage(t.errors[answer.error] ?? 'Your admin role cannot do this.');
    if (answer.token) setResetLink(`${window.location.origin}/id/my-invitations#reset=${answer.token}`);
    if (answer.customer) setBlocked(answer.customer.blocked);
  };
  const remove = async () => {
    if (!window.confirm(`Delete ${customer!.name} (${customer!.email}) with all invitations, guest lists and photos? Guest links stop working. This cannot be undone.`)) return;
    const answer = await call(`/customers/${customer!.id}`, true, 'DELETE');
    if (answer.ok) window.location.assign('/admin/invitations');
    else setMessage(t.errors[answer.error] ?? 'Your admin role cannot do this.');
  };
  const chat = (text: string) => `https://wa.me/${customer!.phone}?text=${encodeURIComponent(text)}`;

  return (
    <section className="iw-card iw-pad iw-big">
      <div className="iw-btns">
        {live
          ? <button type="button" className="iw-btn iw-btn--soft" disabled={busy} onClick={() => { if (window.confirm('Take this invitation offline? Guests can no longer open it.')) void run({ status: 'draft' }); }}>Take offline</button>
          : <button type="button" className="iw-btn iw-btn--big" disabled={busy} onClick={publish}>Payment received, publish</button>}
        <span>Order <strong>{orderCode(invitation.id)}</strong>, {plan.name}, {rupiah(plan.price)}</span>
      </div>
      {message ? <p className="iw-error" role="alert">{message}</p> : null}
      <label className="iw-field" style={{ maxWidth: 280 }}>
        <span className="iw-label">Online until</span>
        <input type="date" className="iw-input" value={invitation.onlineUntil} disabled={busy} onChange={(event) => { void run({ onlineUntil: event.target.value }); }} />
        <small>{invitation.onlineUntil ? 'Set by you. Clear it to follow the package.' : `By package: ${lastDay || 'no end date'}`}</small>
      </label>
      {customer ? (
        <>
          <p><strong>{customer.name}</strong>, {customer.email}, +{customer.phone}{blocked ? ' (account blocked)' : ''}</p>
          <LeadNotes lead={lead} />
          <div className="iw-btns">
            <a className="iw-btn iw-btn--soft" target="_blank" rel="noopener noreferrer" href={chat(live ? `Halo ${customer.name}, undangan ${invitation.title} sudah online. Silakan kirim tautan tamu dari akun Anda.` : `Halo ${customer.name}, terima kasih sudah memesan undangan ${invitation.title} (${plan.name}, ${rupiah(plan.price)}).`)}>WhatsApp customer</a>
            <button type="button" className="iw-btn iw-btn--text" onClick={() => account({ reset: true })}>New password link</button>
            <button type="button" className="iw-btn iw-btn--text" onClick={() => { if (blocked || window.confirm('Block this account? The customer is logged out and cannot log in. Published invitations stay online.')) void account({ blocked: !blocked }); }}>{blocked ? 'Unblock account' : 'Block account'}</button>
            <button type="button" className="iw-btn iw-btn--text iw-error" onClick={remove}>Delete account</button>
          </div>
          {resetLink ? (
            <p className="iw-note">
              This link works once, for 24 hours. Send it only to the customer’s registered number.{' '}
              <a target="_blank" rel="noopener noreferrer" href={chat(`Halo ${customer.name}, buat kata sandi baru Anda di sini (berlaku 24 jam, sekali pakai):\n${resetLink}`)}>Send on WhatsApp</a>
            </p>
          ) : null}
        </>
      ) : <p>Made in the admin, without a customer account.</p>}
    </section>
  );
}
