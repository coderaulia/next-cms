'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks, productPrices } from '@/config/offers';

import './psikotest.css';

const price = `From IDR ${productPrices.psikotestMonthlyThousand}k a month`;
const demoTestsUrl = 'https://psikotest.vanaila.com/tests';
const whiteLabelUrl = 'https://psikotest.vanaila.com/white-label';

// Durations are the ones Psikotest shows in its own test library; tests without a published duration say so in `note`.
type Test = { question: string; name: string; minutes?: number; note?: string };

const tests: Test[] = [
  { question: 'How do they work with others?', name: 'DISC personality', minutes: 15 },
  { question: 'How well do they solve problems?', name: 'Cognitive test', minutes: 25 },
  { question: 'Do they stay accurate under pressure?', name: 'Kraepelin', note: 'timed' },
  { question: 'What is their character like?', name: 'Big 5 personality', minutes: 12 },
  { question: 'I want a deeper personality profile', name: '16PF personality', minutes: 20 },
  { question: 'I have my own questions', name: 'Your own test', note: 'from a CSV file' }
];

const stages = [
  { name: 'Applied', text: 'Every new candidate starts here.' },
  { name: 'Screened', text: 'Tag the people worth testing.' },
  { name: 'Tested', text: 'Scores fill in by themselves.' },
  { name: 'Review', text: 'Read the results with your team.' },
  { name: 'Interview', text: 'Meet your shortlist.' },
  { name: 'Offered', text: 'Tell them the good news.' }
];

const steps = [
  { title: 'Create your workspace', text: 'Sign up and add your company profile.' },
  { title: 'Choose the tests', text: 'Pick from the library or upload your own.' },
  { title: 'Check the setup', text: 'Set the time limits and read the consent text.' },
  { title: 'Share the link', text: 'Send it directly, by email or as a QR code.' }
];

const questions = [
  {
    ask: 'Can I hire on the score alone?',
    answer:
      "We don't recommend it. Use the score next to the interview and the CV, and ask a licensed psychologist to interpret the results when the decision matters."
  },
  {
    ask: 'Can we use our own test?',
    answer: 'Yes. Upload the questions as a CSV file and Psikotest handles the sending and the scoring.'
  },
  {
    ask: 'Can a candidate copy the questions?',
    answer:
      'Psikotest makes it harder. Questions appear one page at a time, copying is blocked, and timed tests stop when the time is up.'
  },
  {
    ask: 'Is it useful after hiring?',
    answer:
      'Yes. The library covers workplace culture, safety and wellbeing. You can also run live team quizzes with a room code and a leaderboard.'
  }
];

function describeLink(chosen: Test[]) {
  const minutes = chosen.reduce((sum, test) => sum + (test.minutes ?? 0), 0);
  const untimed = chosen.filter((test) => !test.minutes).map((test) => (test.name === 'Kraepelin' ? 'Kraepelin' : 'your own test'));
  const count = `${chosen.length} ${chosen.length === 1 ? 'test' : 'tests'}`;
  const length = minutes ? `, about ${minutes} minutes${untimed.length ? ` plus ${untimed.join(' and ')}` : ''}` : '';
  const howMany = chosen.length === 1 ? 'it' : chosen.length === 2 ? 'both' : 'them all';
  return { summary: `${count}${length}.`, sitting: `The candidate does ${howMany} in one sitting.` };
}

export function PsikotestPageView() {
  const whatsApp = useWhatsApp();
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set([tests[0].name, tests[1].name]));

  const chosen = tests.filter((test) => picked.has(test.name));
  const { summary, sitting } = describeLink(chosen);

  const toggle = (name: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  return (
    <main className="pg-psikotest">
      <section className="b-hero" data-tone="violet">
        <div className="b-hero__top">
          <h1 className="b-h1">Test every candidate with one link.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">Start with your next opening.</div>
            <p>Psikotest sends the tests, scores the answers and puts every candidate on one hiring board.</p>
            <strong className="b-price">{price}</strong>
            <Action href={productLinks.psikotest} track="Psikotest hero">
              Try Psikotest
            </Action>
          </div>
          <img
            className="b-screen"
            src="/psikotest/new-assessment.png"
            alt="Psikotest screen for creating a first assessment, with test types on the left and setup steps on the right"
            width={1920}
            height={963}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="tests">
        <div className="b-head">
          <h2 className="b-h2--big">What do you need to know about them?</h2>
          <p className="b-lead">
            Tick the questions you ask yourself after every interview. We&apos;ll put the matching tests in one link.
          </p>
        </div>
        <div className="b-two pick">
          <div role="group" aria-label="What you want to know" className="ask">
            {tests.map((test) => (
              <button key={test.name} type="button" aria-pressed={picked.has(test.name)} onClick={() => toggle(test.name)}>
                {test.question}
              </button>
            ))}
          </div>
          <div className="b-card" data-tone="white">
            <h3 className="b-h3">Your test link</h3>
            <div className="b-rows">
              {chosen.map((test) => (
                <div key={test.name} className="b-row">
                  <span>{test.name}</span>
                  <span>{test.minutes ? `about ${test.minutes} min` : test.note}</span>
                </div>
              ))}
            </div>
            <p className="total" role="status">
              {chosen.length ? (
                <>
                  <strong>{summary}</strong> {sitting}
                </>
              ) : (
                'Tick at least one question and the matching test appears here.'
              )}
            </p>
            <Action href={productLinks.psikotest} track="Psikotest test picker">
              Set this up in Psikotest
            </Action>
          </div>
        </div>
        <p className="b-lead all">
          There are 21 ready-made tests: 5 on personality, 2 on thinking skills, 11 on workplace and safety culture, and
          3 on wellbeing. Your own questionnaire can go in as a CSV file.
        </p>
      </section>

      <article className="b-band" data-tone="mango">
        <div className="b-tell">
          <h2 className="b-h2--big">Take a test yourself first.</h2>
          <p>Sit where your candidate sits. The public demo tests are free and need no account.</p>
          <Action href={demoTestsUrl} track="Psikotest demo test">
            Take a free demo test
          </Action>
        </div>
        <div className="b-shot">
          <img
            src="/psikotest/demo-tests.png"
            alt="Psikotest start screen listing DISC at about 15 minutes, Big 5 at about 12 and IQ at about 25"
            width={584}
            height={389}
            loading="lazy"
            decoding="async"
          />
        </div>
      </article>
      <article className="b-band b-band--flip" data-tone="pink">
        <div className="b-tell">
          <h2 className="b-h2--big">Nothing for candidates to install.</h2>
          <p>They open your link on a phone or laptop, agree to the terms and start.</p>
          <ul className="b-ticks">
            <li>No app and no account</li>
            <li>English or Indonesian, their choice</li>
            <li>One page at a time, with copying blocked</li>
          </ul>
        </div>
        <div className="b-shot">
          <img
            src="/psikotest/candidate-consent.png"
            alt="The consent screen a candidate reads before the test starts"
            width={948}
            height={632}
            loading="lazy"
            decoding="async"
          />
        </div>
      </article>

      <section className="b-sec b-stack" data-tone="plum" id="board">
        <div className="b-two">
          <h2 className="b-h2--big">Everyone you&apos;re hiring, on one board.</h2>
          <p className="b-lead">
            Drag people from one stage to the next. Their scores travel with them, so nobody has to dig through email
            before a decision.
          </p>
        </div>
        <ol className="b-plain stages">
          {stages.map((stage) => (
            <li key={stage.name}>
              <h3>{stage.name}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-cols two">
        <article data-tone="sky">
          <h2 className="b-h2">A report with a psychologist&apos;s signature.</h2>
          <p>
            Scores are automatic. A licensed psychologist can then review them, write the interpretation and sign the PDF
            inside Psikotest.
          </p>
        </article>
        <article data-tone="coral">
          <h2 className="b-h2">Your company&apos;s name on all of it.</h2>
          <p>Put your logo on the reports, or run the whole test portal under your own brand and web address.</p>
          <Action href={whiteLabelUrl} track="Psikotest white-label" className="b-btn b-btn--line">
            See the white-label version
          </Action>
        </article>
      </section>

      <section className="b-sec" data-tone="paper" id="price">
        <div className="b-two">
          <div className="b-col">
            <h2 className="cost">
              <span>From</span> IDR {productPrices.psikotestMonthlyThousand}k <span>a month</span>
            </h2>
            <p className="b-lead">Sign up online and set up your first test today. No sales call needed.</p>
            <Action href={productLinks.psikotest} track="Psikotest price" className="b-btn b-btn--lg">
              Try Psikotest
            </Action>
          </div>
          <ol className="b-steps two-up">
            {steps.map((step) => (
              <li key={step.title}>
                <h3 className="b-h4">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="b-sec" data-tone="lilac" id="questions">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">Before you sign up.</h2>
            <p className="b-lead">
              Wondering about something else? A founder replies within 24&nbsp;business&nbsp;hours.
            </p>
            <Action
              href={whatsApp('Hi Vanaila, I have a question about Psikotest.')}
              track="Psikotest question"
              className="b-btn b-btn--line"
            >
              Ask on WhatsApp
            </Action>
          </div>
          <div className="b-faq">
            {questions.map((item, index) => (
              <details key={item.ask} open={index === 0}>
                <summary>{item.ask}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="violet" title="Your next hire is one link away.">
        <Action href={productLinks.psikotest} track="Psikotest closing" className="b-btn b-btn--lg">
          Try Psikotest
        </Action>
        <span>{price}.</span>
      </Closing>
    </main>
  );
}
