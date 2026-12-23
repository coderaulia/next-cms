'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { AiBand } from '@/components/brand/AiBand';
import { productLinks } from '@/config/offers';
import { psikotestCopy } from '@/content/psikotest';
import { useCopy } from '@/i18n/pageCopy';

import './psikotest.css';

const demoTestsUrl = 'https://psikotest.vanaila.com/tests';
const whiteLabelUrl = 'https://psikotest.vanaila.com/white-label';

// Minutes are the ones Psikotest shows in its own test library; undefined where it shows none.
// Texts are in src/content/psikotest.ts, in the same order.
const testMinutes = [15, 25, undefined, 12, 20, undefined];

export function PsikotestPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(psikotestCopy);
  const [picked, setPicked] = useState<ReadonlySet<number>>(() => new Set([0, 1]));

  const tests = t.picker.tests.map((test, index) => ({ ...test, minutes: testMinutes[index] }));
  const chosen = tests.filter((_, index) => picked.has(index));
  const summary = t.picker.summary(
    chosen.length,
    chosen.reduce((sum, test) => sum + (test.minutes ?? 0), 0),
    chosen.filter((test) => !test.minutes).map((test) => test.short)
  );

  const toggle = (index: number) =>
    setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <main className="pg-psikotest">
      <section className="b-hero" data-tone="violet">
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">{t.hero.accent}</div>
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.price}</strong>
            <Action href={productLinks.psikotest} track="Psikotest hero">
              {t.try}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/psikotest/new-assessment.png"
            alt={t.hero.alt}
            width={1920}
            height={963}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="tests">
        <div className="b-head">
          <h2 className="b-h2--big">{t.picker.heading}</h2>
          <p className="b-lead">{t.picker.lead}</p>
        </div>
        <div className="b-two pick">
          <div role="group" aria-label={t.picker.label} className="ask">
            {tests.map((test, index) => (
              <button key={test.name} type="button" aria-pressed={picked.has(index)} onClick={() => toggle(index)}>
                {test.question}
              </button>
            ))}
          </div>
          <div className="b-card" data-tone="white">
            <h3 className="b-h3">{t.picker.yourLink}</h3>
            <div className="b-rows">
              {chosen.map((test) => (
                <div key={test.name} className="b-row">
                  <span>{test.name}</span>
                  <span>{test.minutes ? t.picker.minutes(test.minutes) : test.note}</span>
                </div>
              ))}
            </div>
            <p className="total" role="status">
              {chosen.length ? (
                <>
                  <strong>{summary}</strong> {t.picker.sitting(chosen.length)}
                </>
              ) : (
                t.picker.empty
              )}
            </p>
            <Action href={productLinks.psikotest} track="Psikotest test picker">
              {t.picker.cta}
            </Action>
          </div>
        </div>
        <p className="b-lead all">{t.picker.library}</p>
      </section>

      <article className="b-band" data-tone="mango">
        <div className="b-tell">
          <h2 className="b-h2--big">{t.demo.heading}</h2>
          <p>{t.demo.text}</p>
          <Action href={demoTestsUrl} track="Psikotest demo test">
            {t.demo.cta}
          </Action>
        </div>
        <div className="b-shot">
          <img
            src="/psikotest/demo-tests.png"
            alt={t.demo.alt}
            width={584}
            height={389}
            loading="lazy"
            decoding="async"
          />
        </div>
      </article>
      <article className="b-band b-band--flip" data-tone="pink">
        <div className="b-tell">
          <h2 className="b-h2--big">{t.candidate.heading}</h2>
          <p>{t.candidate.text}</p>
          <ul className="b-ticks">
            {t.candidate.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <div className="b-shot">
          <img
            src="/psikotest/candidate-consent.png"
            alt={t.candidate.alt}
            width={948}
            height={632}
            loading="lazy"
            decoding="async"
          />
        </div>
      </article>

      <section className="b-sec b-stack" data-tone="plum" id="board">
        <div className="b-two">
          <h2 className="b-h2--big">{t.board.heading}</h2>
          <p className="b-lead">{t.board.lead}</p>
        </div>
        <ol className="b-plain stages">
          {t.board.stages.map((stage) => (
            <li key={stage.name}>
              <h3>{stage.name}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-cols two">
        <article data-tone="sky">
          <h2 className="b-h2">{t.report.heading}</h2>
          <p>{t.report.text}</p>
        </article>
        <article data-tone="coral">
          <h2 className="b-h2">{t.brand.heading}</h2>
          <p>{t.brand.text}</p>
          <Action href={whiteLabelUrl} track="Psikotest white-label" className="b-btn b-btn--line">
            {t.brand.cta}
          </Action>
        </article>
      </section>

      <section className="b-sec" data-tone="paper" id="price">
        <div className="b-two">
          <div className="b-col">
            <h2 className="cost">
              <span>{t.cost.from}</span> {t.cost.amount} <span>{t.cost.per}</span>
            </h2>
            <p className="b-lead">{t.cost.lead}</p>
            <Action href={productLinks.psikotest} track="Psikotest price" className="b-btn b-btn--lg">
              {t.try}
            </Action>
          </div>
          <ol className="b-steps two-up">
            {t.cost.steps.map((step) => (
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
            <h2 className="b-h2--big">{t.faq.heading}</h2>
            <p className="b-lead">{t.faq.lead}</p>
            <Action
              href={whatsApp(t.faq.message)}
              track="Psikotest question"
              className="b-btn b-btn--line"
            >
              {t.faq.cta}
            </Action>
          </div>
          <div className="b-faq">
            {t.faq.items.map((item, index) => (
              <details key={item.ask} open={index === 0}>
                <summary>{item.ask}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <AiBand text={t.ai} />

      <Closing tone="violet" title={t.closing}>
        <Action href={productLinks.psikotest} track="Psikotest closing" className="b-btn b-btn--lg">
          {t.try}
        </Action>
        <span>{t.price}.</span>
      </Closing>
    </main>
  );
}
