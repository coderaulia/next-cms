'use client';

import { useLocale } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { Action, Closing, Corners, useWhatsApp } from '@/components/brand';
import { planPoints } from '@/components/invitations/OrderPanel';
import { designExample, designPicture, invitationDesigns, type InvitationDesign } from '@/config/invitation-designs';
import { invitationPlans, rupiah } from '@/config/invitation-plans';
import { editorCopy } from '@/content/invitationEditor';
import { invitationsCopy, startKey } from '@/content/invitations';
import { useRouter } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import { GuestTour, type ExampleMessages } from './GuestTour';
import './invitations.css';

export function InvitationsPageView({ messages }: { messages: ExampleMessages }) {
  const t = useCopy(invitationsCopy);
  const words = useCopy(editorCopy).order;
  const whatsApp = useWhatsApp();
  const router = useRouter();
  // The examples open in the language of this page.
  const english = useLocale() === 'en';
  const exampleOf = (id: InvitationDesign) => designExample(id) + (english ? '?lang=en' : '');
  const sizes = invitationPlans.filter((plan) => plan.album).map((plan) => t.albumSize(plan.album, plan.name)).join(', ');
  const without = invitationPlans.filter((plan) => !plan.album).map((plan) => plan.name).join(', ');
  const [names, setNames] = useState({ bride: '', groom: '', date: '' });
  const [design, setDesign] = useState<InvitationDesign>('melati');

  const start = (event: FormEvent) => {
    event.preventDefault();
    localStorage.setItem(startKey, JSON.stringify({ ...names, design }));
    router.push('/my-invitations');
  };

  return (
    <main className="pg-invitations">
      <section className="b-hero b-hero--plain" data-tone="plum" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="ivp-hero">
          <div className="b-col">
            <h1 className="b-h1 b-h1--mid">{t.title[0]}<br />{t.title[1]}</h1>
            <p className="b-lead">{t.lead}</p>
            <form className="ivp-start" id="start" onSubmit={start}>
              <h2 className="b-h4">{t.start.heading}</h2>
              <label className="b-field">{t.start.bride}<input className="b-input" required maxLength={30} value={names.bride} onChange={(event) => setNames({ ...names, bride: event.target.value })} /></label>
              <label className="b-field">{t.start.groom}<input className="b-input" required maxLength={30} value={names.groom} onChange={(event) => setNames({ ...names, groom: event.target.value })} /></label>
              <label className="b-field ivp-date">{t.start.date}<input className="b-input" type="date" min="2020-01-01" max="2099-12-31" value={names.date} onChange={(event) => setNames({ ...names, date: event.target.value })} /></label>
              <p className="ivp-chosen"><a href="#designs">{t.start.design}: <b>{invitationDesigns.find(({ id }) => id === design)?.name}</b></a></p>
              <button className="b-btn b-btn--lg" data-analytics-event="cta_click" data-analytics-label="Invitations start">{t.start.go}</button>
              <p className="b-note">{t.start.note}</p>
            </form>
          </div>
          <a className="ivp-phones" href={exampleOf('melati')} target="_blank" rel="noopener noreferrer">
            <img src="/invitations/screens/melati.webp" alt={t.examplePhone} width={390} height={800} fetchPriority="high" />
            <img src="/invitations/screens/truntum-open.webp" alt={t.exampleInside} width={390} height={800} />
            <span className="b-btn b-btn--line">{t.example}</span>
          </a>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="white" id="designs">
        <div className="b-stack ivp-lead">
          <h2 className="b-h2--big">{t.designsHeading}</h2>
          <p className="b-lead">{t.designsText}</p>
        </div>
        <ul className="ivp-designs">
          {invitationDesigns.map(({ id, name }) => (
            <li key={id}>
              <a href={exampleOf(id)} target="_blank" rel="noopener noreferrer" data-cursor="view" data-analytics-event="cta_click" data-analytics-label={`Invitation example ${name}`}>
                <img src={designPicture(id)} alt={t.designAlt(name)} width={390} height={800} loading="lazy" />
              </a>
              <h3 className="b-h4">{name}</h3>
              <p>{t.designs[id]}</p>
              <div>
                <button type="button" className={design === id ? 'b-btn' : 'b-btn b-btn--line'} aria-pressed={design === id} onClick={() => { setDesign(id); document.getElementById('start')?.scrollIntoView({ block: 'center' }); }}>{design === id ? t.designChosen : t.designPick}</button>
                <a className="b-link" href={exampleOf(id)} target="_blank" rel="noopener noreferrer" aria-label={`${t.designTry} ${name}`}>{t.designTry}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="b-sec" data-tone="plum" id="guest">
        <GuestTour design={design} onDesign={setDesign} messages={messages} english={english} />
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{t.lockHeading}</h2>
            <p className="b-lead">{t.lockText}</p>
          </div>
          <div className="b-col">
            <ul className="b-ticks">{t.lockPoints.map((point) => <li key={point}>{point}</li>)}</ul>
            <p className="b-note">{t.lockNote}</p>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="pink">
        <div className="ivp-inside">
          <img src="/invitations/screens/couple.webp" alt={t.exampleReply} width={390} height={800} loading="lazy" />
          <div className="b-stack">
            <h2 className="b-h2--big">{t.insideHeading}</h2>
            <dl className="ivp-parts">{t.inside.map(([title, text]) => <div key={title}><dt className="b-h4">{title}</dt><dd>{text}</dd></div>)}</dl>
            <p className="b-note">{t.album(sizes, without)}</p>
          </div>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <h2 className="b-h2">{t.stepsHeading}</h2>
        <ol className="b-steps">{t.steps.map(([title, text]) => <li key={title}><h3 className="b-h4">{title}</h3><p>{text}</p></li>)}</ol>
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="packages">
        <h2 className="b-h2--big">{t.plansHeading}</h2>
        <div className="b-cards ivp-plans" style={{ '--cols': 4 } as React.CSSProperties}>
          {invitationPlans.map((plan) => (
            <article key={plan.id} className="b-card" data-tone={plan.recommended ? 'violet' : 'white'}>
              <h3 className="b-h4">{plan.name}</h3>
              <p className="ivp-badge">{plan.recommended ? words.popular : ''}</p>
              <strong className="b-h3">{rupiah(plan.price)}</strong>
              <ul className="b-ticks">{planPoints(plan, words).map((point) => <li key={point}>{point}</li>)}</ul>
              <Action href="#start" track={`Invitations ${plan.name}`}>{t.plansCta}</Action>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two">
          <h2 className="b-h2">{t.faqHeading}</h2>
          <div className="b-faq">{t.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </div>
      </section>

      <Closing tone="coral" title={t.closing}>
        <Action href="#start" track="Invitations closing" className="b-btn b-btn--lg">{t.start.go}</Action>
        <Action href={whatsApp(t.askMessage)} track="Invitations question" className="b-link">{t.ask}</Action>
      </Closing>
    </main>
  );
}
