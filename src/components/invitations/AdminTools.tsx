'use client';

import { useEffect, useState } from 'react';

import { planOf, rupiah } from '@/config/invitation-plans';
import { editorCopy } from '@/content/invitationEditor';
import { LeadNotes } from '@/components/admin/LeadNotes';
import { orderCode } from '@/features/invitations/types';
import { invitationProblems } from '@/features/invitations/validators';

import type { PaymentAccount } from '@/features/cms/types';

import { call } from './api';
import type { AdminTools as Tools } from './Workspace';

const t = editorCopy.en;

/** The admin's part of the editor: publish after payment, how long it stays online, and the customer's account. */
export function AdminTools({ invitation, data, customer, lead, lastDay, update }: Tools) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [blocked, setBlocked] = useState(customer?.blocked ?? false);
  const [resetLink, setResetLink] = useState('');
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [digits, setDigits] = useState(0);
  useEffect(() => {
    void call<{ payment: { accounts: PaymentAccount[] }; digits: number }>(`/${invitation.id}/payment`, true).then((answer) => {
      if (!answer.ok) return;
      setAccounts(answer.payment.accounts);
      setDigits(answer.digits);
    });
  }, [invitation.id]);
  const plan = planOf(invitation.plan);
  const amount = rupiah(plan.price + digits);
  const live = invitation.status === 'live';
  const problems = invitationProblems(data).map((problem) => t.order.problems[problem]);
  const ended = live && lastDay !== '' && lastDay < new Date().toISOString().slice(0, 10);

  const run = async (body: object) => {
    setBusy(true);
    const problem = await update(body);
    setMessage(problem ? (t.errors[problem] ?? t.errors.server) : '');
    setBusy(false);
  };
  const publish = () => {
    const missing = problems.length ? `\n\nNot complete yet:\n${problems.map((problem) => `- ${problem}`).join('\n')}\nGuests will see it like this.` : '';
    if (window.confirm(`Publish now? Guests can open it right away. Price: ${amount} for ${plan.name}. You can also publish before it is paid.${missing}`)) void run({ status: 'live', override: problems.length > 0 });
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
          : <button type="button" className="iw-btn iw-btn--big" disabled={busy} onClick={publish}>{problems.length ? 'Publish anyway' : 'Publish'}</button>}
        <span>Order <strong>{orderCode(invitation.id)}</strong>, {plan.name}, <strong>{amount}</strong>{digits ? ' (exact amount to look for in your bank statement)' : ''}</span>
      </div>
      {problems.length ? (
        <div className="iw-note">
          <strong>Not complete yet</strong>
          <ul>{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>
        </div>
      ) : null}
      {ended ? <p className="iw-note">Its last day online was {lastDay}, so guests see that it has ended. Choose a later day under “Online until” to open it again.</p> : null}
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
            <a className="iw-btn iw-btn--soft" target="_blank" rel="noopener noreferrer" href={chat(live ? `Halo ${customer.name}, undangan ${invitation.title} sudah online. Silakan kirim tautan tamu dari akun Anda.` : `Halo ${customer.name}, terima kasih sudah memesan undangan ${invitation.title} (${plan.name}, ${amount}).${accounts.length ? `\n\nMohon transfer tepat ${amount}${digits ? ' (tiga angka terakhir adalah kode unik)' : ''} ke:\n${accounts.map((account) => `${account.bank} ${account.number} a.n. ${account.name}`).join('\n')}\n\nKode pesanan: ${orderCode(invitation.id)}\nSetelah transfer, mohon kirim buktinya di sini.` : ''}`)}>WhatsApp customer</a>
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
