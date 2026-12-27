'use client';

import { useEffect, useState } from 'react';

import { useWhatsApp } from '@/components/brand';
import { rupiah, type InvitationPlan } from '@/config/invitation-plans';
import type { EditorCopy } from '@/content/invitationEditor';
import type { PaymentSettings } from '@/features/cms/types';
import { orderCode, type Invitation } from '@/features/invitations/types';

import { call } from './api';

/** After ordering: the amount, our accounts (Admin → Settings → Payment) and the message with the proof. */
export function PaymentDetails({ invitation, plan, t, locale }: { invitation: Invitation; plan: InvitationPlan; t: EditorCopy; locale: string }) {
  const words = t.order;
  const whatsApp = useWhatsApp();
  // undefined while loading; null when it failed: then WhatsApp is the way, as without accounts
  const [payment, setPayment] = useState<PaymentSettings | null | undefined>(undefined);
  const [digits, setDigits] = useState(0);
  const [copied, setCopied] = useState('');
  const code = orderCode(invitation.id);
  const price = rupiah(plan.price + digits);

  useEffect(() => {
    let gone = false;
    void call<{ payment: PaymentSettings; digits: number }>(`/${invitation.id}/payment`, false).then((answer) => {
      if (gone) return;
      if (answer.ok) setDigits(answer.digits);
      setPayment(answer.ok ? answer.payment : null);
    });
    return () => { gone = true; };
  }, [invitation.id]);

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      // Without permission the number can still be selected by hand.
    }
  };
  const copyButton = (text: string, id: string, label: string) => (
    <button type="button" className="iw-btn iw-btn--soft" onClick={() => copy(text, id)} aria-label={`${words.copy}: ${label}`}>{copied === id ? words.copied : words.copy}</button>
  );

  const accounts = payment?.accounts ?? [];
  const note = (locale === 'id' ? payment?.noteId : payment?.noteEn) || payment?.noteId || payment?.noteEn;
  const pays = accounts.length > 0;

  return (
    <section className="iw-card iw-pad iw-big" aria-busy={payment === undefined}>
      <h3>{words.waiting}</h3>
      {payment === undefined ? <p role="status">…</p> : (
        <>
          <p>{pays ? words.payText : words.waitingText}</p>
          {pays ? (
            <ul className="iw-pay">
              <li><span><small>{words.amount} ({plan.name})</small><strong>{digits ? <>{price.slice(0, -3)}<mark>{price.slice(-3)}</mark></> : price}</strong>{digits ? <small>{words.digits(rupiah(plan.price), rupiah(digits))}</small> : null}</span>{copyButton(String(plan.price + digits), 'amount', words.amount)}</li>
              {accounts.map((account, index) => (
                <li key={index}>
                  <span><small>{account.bank}</small><strong>{account.number}</strong><small>{words.holder} {account.name}</small></span>
                  {copyButton(account.number.replace(/\D/g, ''), `account-${index}`, account.bank)}
                </li>
              ))}
            </ul>
          ) : <p><strong>{plan.name}, {price}</strong></p>}
          {note ? <p className="iw-lines">{note}</p> : null}
          <p>{words.code}: <strong>{code}</strong></p>
          <a className="iw-btn" href={whatsApp((pays ? words.paidMessage : words.message)(invitation.title, code, plan.name, price))} target="_blank" rel="noopener noreferrer">{pays ? words.sendProof : words.send}</a>
          {pays ? <small>{words.paySafe}</small> : null}
        </>
      )}
    </section>
  );
}
