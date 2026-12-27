'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

import { useWhatsApp } from '@/components/brand';
import { invitationPlans, planOf, rupiah, type InvitationPlan } from '@/config/invitation-plans';
import type { EditorCopy } from '@/content/invitationEditor';
import { orderCode, type Invitation, type InvitationData } from '@/features/invitations/types';
import { invitationProblems } from '@/features/invitations/validators';

import { call } from './api';

export function planPoints(plan: InvitationPlan, t: EditorCopy['order']) {
  return [t.guests(plan.guests), t.photos(plan.photos, plan.photoMb), t.months(plan.months), t.album(plan.album), t.links, t.wishes, ...(plan.door ? [t.door] : [])];
}

/** Choosing a package, ordering it, and what happens after that. */
export function OrderPanel({ invitation, data, lastDay, admin, t, choose, save, setInvitation, onDeleted, toGuests, locale }: {
  invitation: Invitation;
  data: InvitationData;
  lastDay: string;
  admin: boolean;
  t: EditorCopy;
  locale: string;
  choose: (plan: InvitationPlan['id']) => Promise<string | null>;
  save: () => Promise<boolean>;
  setInvitation: (invitation: Invitation) => void;
  onDeleted: () => void;
  toGuests: () => void;
}) {
  const words = t.order;
  const whatsApp = useWhatsApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const plan = planOf(invitation.plan);
  const code = orderCode(invitation.id);
  const problems = invitationProblems(data);
  const say = (problem: string | null) => setError(problem ? (t.errors[problem] ?? t.errors.server) : '');

  const order = async () => {
    setBusy(true);
    say(null);
    if (await save()) {
      const answer = await call<{ invitation: Invitation }>(`/${invitation.id}/order`, admin, 'POST', {});
      if (answer.ok) setInvitation(answer.invitation);
      else say(answer.error);
    } else say('server');
    setBusy(false);
  };
  const remove = async () => {
    if (!window.confirm(words.deleteSure)) return;
    const answer = await call(`/${invitation.id}`, admin, 'DELETE');
    if (answer.ok) onDeleted();
    else say(answer.error);
  };
  const day = lastDay ? new Date(`${lastDay}T00:00:00`).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <div className="iw-form">
      {invitation.status === 'waiting' && !admin ? (
        <section className="iw-card iw-pad iw-big">
          <h3>{words.waiting}</h3>
          <p>{words.waitingText}</p>
          <p><strong>{plan.name}, {rupiah(plan.price)}</strong><br />{words.code}: <strong>{code}</strong></p>
          <a className="iw-btn" href={whatsApp(words.message(invitation.title, code, plan.name, rupiah(plan.price)))} target="_blank" rel="noopener noreferrer">{words.send}</a>
        </section>
      ) : null}
      {invitation.status === 'live' && !admin ? (
        <section className="iw-card iw-pad iw-big">
          <h3>{words.live}</h3>
          <p>{words.liveText}</p>
          <p><strong>{plan.name}</strong><br />{day ? words.until(day) : words.forever}</p>
          <div className="iw-btns">
            <button type="button" className="iw-btn" onClick={toGuests}>{words.toGuests}</button>
            <a className="iw-btn iw-btn--text" href={whatsApp(words.upgradeMessage(invitation.title, code))} target="_blank" rel="noopener noreferrer">{words.upgrade}</a>
          </div>
        </section>
      ) : null}

      {invitation.status === 'draft' || admin ? (
        <section className="iw-card iw-pad">
          <h3>{words.heading}</h3>
          <p>{words.lead}</p>
          <div className="iw-plans" role="radiogroup" aria-label={words.heading}>
            {invitationPlans.map((item) => (
              <label key={item.id} className="iw-plan">
                <input type="radio" name="plan" checked={item.id === plan.id} onChange={async () => say(await choose(item.id))} />
                <span><strong>{item.name}</strong>{item.recommended ? <em>{words.popular}</em> : null}</span>
                <b>{rupiah(item.price)}</b>
                <ul>{planPoints(item, words).map((point) => <li key={point}><Check size={16} aria-hidden="true" /> {point}</li>)}</ul>
              </label>
            ))}
          </div>
          {admin ? null : (
            <>
              {problems.length ? (
                <div className="iw-note">
                  <strong>{words.missing}</strong>
                  <ul>{problems.map((problem) => <li key={problem}>{words.problems[problem]}</li>)}</ul>
                </div>
              ) : null}
              <button type="button" className="iw-btn iw-btn--big" disabled={busy || problems.length > 0} onClick={order}>{words.go(rupiah(plan.price))}</button>
              <small>{words.note}</small>
            </>
          )}
        </section>
      ) : null}
      {error ? <p className="iw-error" role="alert">{error}</p> : null}
      {admin || !invitation.publishedAt ? <button type="button" className="iw-btn iw-btn--text iw-error" onClick={remove}>{words.delete}</button> : null}
    </div>
  );
}
