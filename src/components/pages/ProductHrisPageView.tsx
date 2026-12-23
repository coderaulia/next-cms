'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { AiBand } from '@/components/brand/AiBand';
import { hrisCopy } from '@/content/hris';
import { useCopy } from '@/i18n/pageCopy';

import './hris.css';

// Texts are in src/content/hris.ts, in the same order.
const jobImages = ['/hris/hris-kpi-management.jpeg', '/hris/hris-assessment.jpeg', '/hris/hris-documents.jpeg'];

// Example values from the product's own probation screen, where HR can edit the pass mark.
const passMark = 75;
const scoreRange = { min: 40, max: 100, start: 70 };

function ProbationExample() {
  const t = useCopy(hrisCopy).probation;
  const [score, setScore] = useState(scoreRange.start);
  const passes = score >= passMark;

  return (
    <div className="b-card try" data-tone="white">
      <div className="try__top">
        <label htmlFor="hris-score">{t.score}</label>
        <output htmlFor="hris-score">{score}</output>
      </div>
      <input
        id="hris-score"
        type="range"
        min={scoreRange.min}
        max={scoreRange.max}
        value={score}
        aria-describedby="hris-pass-mark"
        onChange={(event) => setScore(Number(event.target.value))}
      />
      <div className="try__scale">
        <span aria-hidden="true">{scoreRange.min}</span>
        <span className="try__mark" id="hris-pass-mark">
          {t.mark(passMark)}
        </span>
        <span aria-hidden="true">{scoreRange.max}</span>
      </div>
      <div className="b-well" aria-live="polite">
        <strong className="b-h4">{passes ? t.passTitle : t.failTitle}</strong>
        <p>{passes ? t.pass : t.fail}</p>
      </div>
    </div>
  );
}

function PriceRequest() {
  const whatsApp = useWhatsApp();
  const t = useCopy(hrisCopy).request;
  const [size, setSize] = useState(1);
  const [focus, setFocus] = useState(0);
  const message = t.message(t.sizes[size], t.focuses[focus].phrase);

  return (
    <div className="b-card ask" data-tone="white">
      <h3 className="b-h3">{t.heading}</h3>
      <p id="hris-team-size">{t.size}</p>
      <div role="group" aria-labelledby="hris-team-size" className="b-pills">
        {t.sizes.map((label, index) => (
          <button key={label} type="button" className="b-pill" aria-pressed={index === size} onClick={() => setSize(index)}>
            {label}
          </button>
        ))}
      </div>
      <p id="hris-focus">{t.focus}</p>
      <div role="group" aria-labelledby="hris-focus" className="b-pills">
        {t.focuses.map(({ label }, index) => (
          <button key={label} type="button" className="b-pill" aria-pressed={index === focus} onClick={() => setFocus(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="b-well" aria-live="polite">
        {message}
      </div>
      <Action href={whatsApp(message)} track="HRIS price request">
        {t.send}
      </Action>
    </div>
  );
}

export function ProductHrisPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(hrisCopy);

  return (
    <main className="pg-hris">
      <section className="b-hero" data-tone="coral" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={whatsApp(t.demoMessage)} track="HRIS hero">
              {t.bookDemo}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/hris/hris-documents.jpeg"
            alt={t.hero.alt}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">{t.jobsHeading}</h2>
        </div>
        <div className="b-faq jobs">
          {t.jobs.map((job, index) => (
            <details key={job.title} name="hris-job" open={index === 0}>
              <summary>{job.title}</summary>
              <div className="job__in">
                <p>{job.text}</p>
                {/* Not lazy: a picture in a closed item would only start loading after the click. */}
                <img src={jobImages[index]} alt={job.alt} fetchPriority="low" decoding="async" />
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="b-sec" data-tone="plum">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{t.probation.heading}</h2>
            <p className="b-lead">{t.probation.lead}</p>
            <p className="b-note">{t.probation.note(passMark)}</p>
          </div>
          <ProbationExample />
        </div>
        <img
          className="proof"
          src="/hris/hris-probation.jpeg"
          alt={t.probation.alt}
          loading="lazy"
          decoding="async"
        />
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2">{t.rolesHeading}</h2>
            <p className="b-lead">{t.rolesLead}</p>
          </div>
          <dl className="who">
            {t.roles.map((role) => (
              <div key={role.name}>
                <dt>{role.name}</dt>
                <dd>{role.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="b-sec price" data-tone="coral">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">
              {t.priceLines[0]}
              <br />
              {t.priceLines[1]}
            </h2>
            <p className="b-lead">{t.priceLead}</p>
            <ul className="b-ticks">
              {t.included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3 className="b-h4 soon__title" id="hris-soon">
              {t.soonHeading}
            </h3>
            <ul className="soon" aria-labelledby="hris-soon">
              {t.comingSoon.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <PriceRequest />
        </div>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two">
          <h2 className="b-h2">{t.faqHeading}</h2>
          <div className="b-faq">
            {t.faq.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <AiBand text={t.ai} />

      <Closing tone="violet" title={t.closing.title}>
        <p>{t.closing.text}</p>
        <Action href={whatsApp(t.demoMessage)} track="HRIS closing" className="b-btn b-btn--lg">
          {t.bookDemo}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
