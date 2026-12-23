'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks, productPrices } from '@/config/offers';

import './lms.css';

const price = `IDR ${productPrices.lmsLifetimeMillion}\u00a0million`;

const learnerSteps = [
  { title: 'Find a course', text: 'They search or filter by topic on their phone, tablet or laptop.' },
  { title: 'Watch the lessons', text: 'They learn at their own pace and continue where they stopped.' },
  { title: 'Take the quiz', text: 'You find out what they understood, without marking papers.' },
  { title: 'Get the certificate', text: 'Certificates go out automatically, so nobody has to ask for one.' }
];

const audiences = [
  { label: 'My own team', message: 'my own team', plan: 'your own team' },
  { label: 'Students', message: 'students', plan: 'students' },
  { label: 'The public', message: 'the public', plan: 'the public' }
];

const questions = [
  {
    question: 'Can I try it before I talk to you?',
    answer: 'Yes. Open briliamind.asia, search for a course and look around. It is the live LMS, not a video.'
  },
  {
    question: 'Do I need my videos ready?',
    answer: 'No. You can build the course outline first and add the videos when they are done.'
  },
  {
    question: 'Can it do something extra for us?',
    answer: 'Tell us what you need. Extra features get a fixed quote before any work starts.'
  }
];

function CoursePlanner() {
  const whatsApp = useWhatsApp();
  const [topic, setTopic] = useState('Customer service basics');
  const [audience, setAudience] = useState(audiences[0]);
  const [lessons, setLessons] = useState(6);
  const [quiz, setQuiz] = useState(true);
  const [certificate, setCertificate] = useState(true);

  const name = topic.trim();
  const extras = [quiz && 'a quiz', certificate && 'a certificate'].filter(Boolean).join(' and ');
  const lessonCount = `${lessons} ${lessons === 1 ? 'lesson' : 'lessons'}`;
  const ending = extras ? `, with ${extras}` : '';
  const message = `Hi Vanaila, I want to teach ${name ? `"${name}"` : 'a course'} to ${audience.message}: ${lessonCount}${ending}. What would the LMS cost?`;

  return (
    <div className="plan">
      <div className="b-card plan__ask" data-tone="white">
        <label className="b-field">
          <span>What will you teach?</span>
          <input
            className="b-input"
            type="text"
            value={topic}
            maxLength={80}
            placeholder="For example: food safety"
            onChange={(event) => setTopic(event.target.value)}
          />
        </label>
        <div className="b-field">
          <span id="lms-audience">Who will learn?</span>
          <div role="group" aria-labelledby="lms-audience" className="b-pills">
            {audiences.map((option) => (
              <button
                key={option.label}
                type="button"
                className="b-pill"
                aria-pressed={option.label === audience.label}
                onClick={() => setAudience(option)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="b-field">
          <div className="plan__count">
            <label htmlFor="lms-lessons">How many lessons?</label>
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
          <span id="lms-ending">How does it end?</span>
          <div role="group" aria-labelledby="lms-ending" className="b-pills">
            <button type="button" className="b-pill" aria-pressed={quiz} onClick={() => setQuiz(!quiz)}>
              Quiz
            </button>
            <button type="button" className="b-pill" aria-pressed={certificate} onClick={() => setCertificate(!certificate)}>
              Certificate
            </button>
          </div>
        </div>
      </div>
      <div className="b-card plan__out" data-tone="sky">
        <h3 className="b-h3">{name || 'Your course'}</h3>
        <p aria-live="polite">
          {lessonCount} for {audience.plan}
          {ending}.
        </p>
        <ul className="b-plain">
          {Array.from({ length: lessons }, (_, index) => (
            <li key={index}>Lesson {index + 1}</li>
          ))}
          {quiz ? <li className="is-end">Quiz</li> : null}
          {certificate ? <li className="is-end">Certificate</li> : null}
        </ul>
        <Action href={whatsApp(message)} track="LMS course plan">
          Send my plan on WhatsApp
        </Action>
      </div>
    </div>
  );
}

export function LmsPageView() {
  const whatsApp = useWhatsApp();

  return (
    <main className="pg-lms">
      <section className="b-hero" data-tone="sky" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top b-hero__top--mid">
          <h1 className="b-h1">Teach it once. Train everyone.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <p>Vanaila LMS puts your courses, quizzes and certificates on one learning site that you own.</p>
            <strong className="b-price">From {price}, lifetime, on premise</strong>
            <Action href={productLinks.lms} track="LMS hero">
              See the LMS live
            </Action>
          </div>
          <img
            className="b-screen"
            src="/lms/lms-live.jpg"
            alt="Briliamind, a live learning site running on Vanaila LMS"
            style={{ objectPosition: 'top center' }}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">Your learners do the rest themselves.</h2>
        </div>
        <ol className="b-steps">
          {learnerSteps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h4">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2--big">Plan your first course now.</h2>
          <p className="b-lead">Four quick answers. Your plan becomes a WhatsApp message, so we know exactly what to quote.</p>
        </div>
        <CoursePlanner />
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-head">
          <h2 className="b-h2--big">Two buttons run each course.</h2>
        </div>
        <img
          className="studio"
          src="/lms/lms-instructor-courses.png"
          alt="Course cards for instructors, each with a Learners button and a Curriculum button"
          loading="lazy"
          decoding="async"
        />
        <div className="b-two">
          <div className="b-col">
            <h3 className="b-h3">Learners</h3>
            <p className="b-lead">See who enrolled and how far each person got, lesson by lesson. You’ll know where people stop.</p>
          </div>
          <div className="b-col">
            <h3 className="b-h3">Curriculum</h3>
            <p className="b-lead">Add chapters, write lesson notes and drop in your YouTube videos. There is no code to write.</p>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="mango">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">
              From {price}.<br />
              Lifetime.
            </h2>
            <p className="b-lead">On premise, so the learning site runs on your own server with your courses and learner records.</p>
            <Action href={whatsApp('Hi Vanaila, I want a quote for the LMS.')} track="LMS price">
              Get an LMS quote
            </Action>
          </div>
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

      <Closing tone="sky" title="Go on, take a look inside.">
        <Action href={productLinks.lms} track="LMS closing" className="b-btn b-btn--lg">
          See the LMS live
        </Action>
        <Action href={whatsApp('Hi Vanaila, I have a question about the LMS.')} track="LMS closing: question" className="b-link">
          Ask a founder on WhatsApp
        </Action>
      </Closing>
    </main>
  );
}
