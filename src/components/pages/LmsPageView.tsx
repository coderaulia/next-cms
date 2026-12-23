'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { AiBand } from '@/components/brand/AiBand';
import { productLinks } from '@/config/offers';
import { lmsCopy } from '@/content/lms';
import { useCopy } from '@/i18n/pageCopy';

import './lms.css';

function CoursePlanner() {
  const whatsApp = useWhatsApp();
  const t = useCopy(lmsCopy).plan;
  const [topic, setTopic] = useState(t.topicExample);
  const [audience, setAudience] = useState(0);
  const [lessons, setLessons] = useState(6);
  const [quiz, setQuiz] = useState(true);
  const [certificate, setCertificate] = useState(true);

  const name = topic.trim();
  const { message: forMessage, plan: forPlan } = t.audiences[audience];
  const lessonCount = t.lessonCount(lessons);
  const extras = t.extras(quiz, certificate);
  const message = t.message(name, forMessage, lessonCount, extras);

  return (
    <div className="plan">
      <div className="b-card plan__ask" data-tone="white">
        <label className="b-field">
          <span>{t.topic}</span>
          <input
            className="b-input"
            type="text"
            value={topic}
            maxLength={80}
            placeholder={t.placeholder}
            onChange={(event) => setTopic(event.target.value)}
          />
        </label>
        <div className="b-field">
          <span id="lms-audience">{t.audience}</span>
          <div role="group" aria-labelledby="lms-audience" className="b-pills">
            {t.audiences.map(({ label }, index) => (
              <button key={label} type="button" className="b-pill" aria-pressed={index === audience} onClick={() => setAudience(index)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="b-field">
          <div className="plan__count">
            <label htmlFor="lms-lessons">{t.lessons}</label>
            <output htmlFor="lms-lessons">{lessons}</output>
          </div>
          <input
            id="lms-lessons"
            type="range"
            min={1}
            max={12}
            value={lessons}
            onChange={(event) => setLessons(Number(event.target.value))}
          />
        </div>
        <div className="b-field">
          <span id="lms-ending">{t.ending}</span>
          <div role="group" aria-labelledby="lms-ending" className="b-pills">
            <button type="button" className="b-pill" aria-pressed={quiz} onClick={() => setQuiz(!quiz)}>
              {t.quiz}
            </button>
            <button type="button" className="b-pill" aria-pressed={certificate} onClick={() => setCertificate(!certificate)}>
              {t.certificate}
            </button>
          </div>
        </div>
      </div>
      <div className="b-card plan__out" data-tone="sky">
        <h3 className="b-h3">{name || t.yourCourse}</h3>
        <p aria-live="polite">{t.summary(lessonCount, forPlan, extras)}</p>
        <ul className="b-plain">
          {Array.from({ length: lessons }, (_, index) => (
            <li key={index}>{t.lesson(index + 1)}</li>
          ))}
          {quiz ? <li className="is-end">{t.quiz}</li> : null}
          {certificate ? <li className="is-end">{t.certificate}</li> : null}
        </ul>
        <Action href={whatsApp(message)} track="LMS course plan">
          {t.send}
        </Action>
      </div>
    </div>
  );
}

export function LmsPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(lmsCopy);

  return (
    <main className="pg-lms">
      <section className="b-hero" data-tone="sky" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top b-hero__top--mid">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={productLinks.lms} track="LMS hero">
              {t.seeLive}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/lms/lms-live.jpg"
            alt={t.hero.alt}
            style={{ objectPosition: 'top center' }}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">{t.learnersHeading}</h2>
        </div>
        <ol className="b-steps">
          {t.learnerSteps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h4">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2--big">{t.plan.heading}</h2>
          <p className="b-lead">{t.plan.lead}</p>
        </div>
        <CoursePlanner />
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-head">
          <h2 className="b-h2--big">{t.manage.heading}</h2>
        </div>
        <img
          className="studio"
          src="/lms/lms-instructor-courses.png"
          alt={t.manage.alt}
          loading="lazy"
          decoding="async"
        />
        <div className="b-two">
          {t.manage.items.map((item) => (
            <div key={item.title} className="b-col">
              <h3 className="b-h3">{item.title}</h3>
              <p className="b-lead">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="b-sec" data-tone="mango">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">
              {t.priceLines[0]}
              <br />
              {t.priceLines[1]}
            </h2>
            <p className="b-lead">{t.priceLead}</p>
            <Action href={whatsApp(t.quoteMessage)} track="LMS price">
              {t.quote}
            </Action>
          </div>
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

      <Closing tone="sky" title={t.closing.title}>
        <Action href={productLinks.lms} track="LMS closing" className="b-btn b-btn--lg">
          {t.seeLive}
        </Action>
        <Action href={whatsApp(t.closing.message)} track="LMS closing: question" className="b-link">
          {t.closing.ask}
        </Action>
      </Closing>
    </main>
  );
}
