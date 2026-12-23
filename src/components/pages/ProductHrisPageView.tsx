'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productPrices } from '@/config/offers';

import './hris.css';

const price = `IDR ${productPrices.hrisLifetimeMillion}\u00a0million`;
const demoMessage = 'Hi Vanaila, we run HR in spreadsheets. I want an HRIS demo.';

const jobs = [
  {
    title: 'Set targets nobody argues about',
    text: 'Give each position its KPIs and adjust one person’s target for one month. If a manager changes a number, HR approves it first.',
    image: '/hris/hris-kpi-management.jpeg',
    alt: 'KPI targets listed by position in Vanaila HRIS'
  },
  {
    title: 'Score skills with proof',
    text: 'Pick a position and its skills load. Rate each one from 1 to 10 and write down the example behind the score.',
    image: '/hris/hris-assessment.jpeg',
    alt: 'Skill scoring for a backend engineer in Vanaila HRIS'
  },
  {
    title: 'Write a contract from live data',
    text: 'Choose PKWTT, PKWT, SK or another letter. Name, signer and date come from the employee record, and it exports as an A4 PDF.',
    image: '/hris/hris-documents.jpeg',
    alt: 'Employment contract preview in Vanaila HRIS'
  }
];

const roles = [
  { name: 'HR', text: 'Keeps the KPI library, approves changes, runs probation reviews and prepares letters.' },
  { name: 'Managers', text: 'Set targets, score their team and record results each month.' },
  { name: 'Employees', text: 'See their own targets and scores, assess themselves and download their letters.' },
  { name: 'Super admin', text: 'Decides who gets access, which modules are on and what needs approval.' }
];

const included = [
  'KPI targets by position',
  'Monthly KPI records',
  'Skill assessments',
  'HR letters and contracts',
  'Probation and improvement plans',
  'Division reports, with Excel and PDF export',
  'Employee directory'
];

// In development. Move an item to `included` when it ships.
const comingSoon = ['Payroll', 'Attendance', 'Leave requests'];

const teamSizes = ['1 to 10', '11 to 50', 'More than 50'];

const focuses = [
  { label: 'KPIs', phrase: 'our KPIs' },
  { label: 'Reviews', phrase: 'our reviews' },
  { label: 'Probation', phrase: 'how we handle probation' },
  { label: 'Letters', phrase: 'our HR letters' }
];

const questions = [
  {
    question: 'Do we have to start with every module?',
    answer: 'No. Start with one, such as KPIs, and switch on the rest later. They all use the same employee record.'
  },
  {
    question: 'Does it handle payroll, attendance and leave?',
    answer: 'Not yet. We are building all three now and they are coming soon. Tell us which one you need first.'
  },
  {
    question: 'Can we use our own letter templates?',
    answer: 'Yes. Edit a template once and every new letter follows it. Indonesian templates for PKWTT, PKWT and SK are included.'
  },
  {
    question: 'Can we bring our employee list with us?',
    answer: 'Yes. The employee directory has import and export.'
  },
  {
    question: 'Our HR process is unusual. Can you change it?',
    answer: 'Yes. We can build a custom module on the same employee record, with a fixed quote before work starts.'
  }
];

// Example values from the product's own probation screen, where HR can edit the pass mark.
const passMark = 75;
const scoreRange = { min: 40, max: 100, start: 70 };

function ProbationExample() {
  const [score, setScore] = useState(scoreRange.start);
  const passes = score >= passMark;

  return (
    <div className="b-card try" data-tone="white">
      <div className="try__top">
        <label htmlFor="hris-score">Final probation score</label>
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
          Pass mark {passMark}
        </span>
        <span aria-hidden="true">{scoreRange.max}</span>
      </div>
      <div className="b-well" aria-live="polite">
        <strong className="b-h4">{passes ? 'Pass mark reached' : 'Below the pass mark'}</strong>
        <p>
          {passes
            ? 'The draft review can be decided as a pass. HR adds context and signs.'
            : 'The review can’t be decided as a pass. HR can extend probation and start an improvement plan from the same screen.'}
        </p>
      </div>
    </div>
  );
}

function PriceRequest() {
  const whatsApp = useWhatsApp();
  const [teamSize, setTeamSize] = useState(teamSizes[1]);
  const [focus, setFocus] = useState(focuses[0]);
  const message = `Hi Vanaila, we have ${teamSize.toLowerCase()} employees and want to fix ${focus.phrase} first. What would HRIS cost, and can we see a demo?`;

  return (
    <div className="b-card ask" data-tone="white">
      <h3 className="b-h3">Get your price</h3>
      <p id="hris-team-size">How many employees do you have?</p>
      <div role="group" aria-labelledby="hris-team-size" className="b-pills">
        {teamSizes.map((size) => (
          <button key={size} type="button" className="b-pill" aria-pressed={size === teamSize} onClick={() => setTeamSize(size)}>
            {size}
          </button>
        ))}
      </div>
      <p id="hris-focus">What do you want to fix first?</p>
      <div role="group" aria-labelledby="hris-focus" className="b-pills">
        {focuses.map((option) => (
          <button
            key={option.label}
            type="button"
            className="b-pill"
            aria-pressed={option.label === focus.label}
            onClick={() => setFocus(option)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="b-well" aria-live="polite">
        {message}
      </div>
      <Action href={whatsApp(message)} track="HRIS price request">
        Send this on WhatsApp
      </Action>
    </div>
  );
}

export function ProductHrisPageView() {
  const whatsApp = useWhatsApp();

  return (
    <main className="pg-hris">
      <section className="b-hero" data-tone="coral" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">Retire the HR spreadsheet.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <p>Vanaila HRIS keeps targets, reviews, probation and HR letters in one employee record.</p>
            <strong className="b-price">From {price}, lifetime, on premise</strong>
            <Action href={whatsApp(demoMessage)} track="HRIS hero">
              Book an HRIS demo
            </Action>
          </div>
          <img
            className="b-screen"
            src="/hris/hris-documents.jpeg"
            alt="An employment contract being prepared in Vanaila HRIS"
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">Which job eats your month?</h2>
        </div>
        <div className="b-faq jobs">
          {jobs.map((job, index) => (
            <details key={job.title} name="hris-job" open={index === 0}>
              <summary>{job.title}</summary>
              <div className="job__in">
                <p>{job.text}</p>
                {/* Not lazy: a picture in a closed item would only start loading after the click. */}
                <img src={job.image} alt={job.alt} fetchPriority="low" decoding="async" />
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="b-sec" data-tone="plum">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">Would they pass probation?</h2>
            <p className="b-lead">
              You set the pass mark. HRIS drafts each review from the KPI scores, so HR checks a decision instead of hunting for last
              month’s numbers.
            </p>
            <p className="b-note">Example with a pass mark of {passMark}. Move the score to see what HR gets.</p>
          </div>
          <ProbationExample />
        </div>
        <img
          className="proof"
          src="/hris/hris-probation.jpeg"
          alt="Probation reviews and improvement plans in Vanaila HRIS"
          loading="lazy"
          decoding="async"
        />
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2">Everyone sees their part. No more.</h2>
            <p className="b-lead">Each person signs in from a browser with their own role, and changes are kept on record.</p>
          </div>
          <dl className="who">
            {roles.map((role) => (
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
              From {price}.<br />
              Lifetime.
            </h2>
            <p className="b-lead">On premise, so it runs on your own server and your employee data stays with you.</p>
            <ul className="b-ticks">
              {included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3 className="b-h4 soon__title" id="hris-soon">Coming soon</h3>
            <ul className="soon" aria-labelledby="hris-soon">
              {comingSoon.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <PriceRequest />
        </div>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two">
          <h2 className="b-h2">Before you ask for a demo.</h2>
          <div className="b-faq">
            {questions.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="violet" title="Show us your spreadsheet.">
        <p>We’ll show you the same work in HRIS.</p>
        <Action href={whatsApp(demoMessage)} track="HRIS closing" className="b-btn b-btn--lg">
          Book an HRIS demo
        </Action>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
