'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { englishPagePrice, productPrices, servicePricesMillion } from '@/config/offers';
import type { LandingPage } from '@/features/cms/types';
import { plainHeading } from './sectionContent';

import './partnership.css';

type PartnershipPageViewProps = {
  page: LandingPage;
};

const REFERRAL_SHARE = '30% of the net project profit';

const needs = [
  { label: 'A business website', phrase: 'They need a business website.' },
  { label: 'An online shop', phrase: 'They need an online shop.' },
  { label: 'A custom business tool', phrase: 'They need a custom business tool.' },
  { label: 'A mobile app', phrase: 'They need a mobile app.' },
  { label: 'HR, hiring or training software', phrase: 'They need HR, hiring or training software.' },
  { label: 'Not sure yet', phrase: 'They are not sure yet what they need.' }
];

const REFER_MESSAGE = "Hi Vanaila, I'd like to refer a client.";

const ways: Array<{
  id: string;
  tone: Tone;
  heading: string;
  body: string;
  you: string;
  we: string;
  get: string;
  cta: string;
  message: string;
}> = [
  {
    id: 'program-1',
    tone: 'pink',
    heading: 'Refer a client',
    body: 'For consultants, agencies and anyone people ask for advice.',
    you: 'Introduce a business with a real project.',
    we: 'Talk to them, quote it and build it.',
    get: `${REFERRAL_SHARE}.`,
    cta: 'Refer a client',
    message: REFER_MESSAGE
  },
  {
    id: 'program-2',
    tone: 'mango',
    heading: 'We build, your name on it',
    body: 'For agencies with more work than developers.',
    you: 'Sell the project under your own brand.',
    we: 'Join your workflow and do the technical work.',
    get: 'Mobile apps and cloud work to add to your offer.',
    cta: 'Ask about white label',
    message: "Hi Vanaila, we're an agency and want to ask about white-label work."
  },
  {
    id: 'program-3',
    tone: 'sky',
    heading: 'Put your product in our projects',
    body: 'For software, cloud and managed service companies.',
    you: 'Show us what your product does.',
    we: 'Connect it to client projects where it fits.',
    get: 'Businesses using your product.',
    cta: 'Show us your product',
    message: "Hi Vanaila, I'd like to show you our product for your client projects."
  }
];

const priceLists = (price: (amount: number) => string) => [
  {
    heading: 'Built for them',
    rows: [
      ['Business website', `from ${price(servicePricesMillion['service-website-development'])}`],
      ['Online shop', `from ${price(servicePricesMillion['service-secure-online-shops'])}`],
      ['Custom business tool', `from ${price(servicePricesMillion['service-custom-business-tools'])}`],
      ['AI for business', `from ${price(servicePricesMillion['service-ai-for-business'])}`],
      ['Marketing video', `from ${price(servicePricesMillion['service-marketing-videos'])}`],
      ['Mobile app', `from ${price(servicePricesMillion['service-mobile-business-app'])}`]
    ]
  },
  {
    heading: 'Our products',
    rows: [
      ['Psikotest', `from ${price(productPrices.psikotestMonthlyMillion)} a month`],
      ['Vanaila HRIS', `from ${price(productPrices.hrisLifetimeMillion)}`],
      ['Vanaila LMS', `from ${price(productPrices.lmsLifetimeMillion)}`],
      ['Flowraze', 'coming soon']
    ]
  }
];

const steps = [
  { heading: 'You send the message', body: 'Tell us who they are and what they need.' },
  { heading: 'A founder replies', body: 'Within 24 business hours, to talk through the project.' },
  { heading: 'Your client gets a quote', body: 'The price is fixed before any work starts.' },
  { heading: 'We build, you earn', body: `Your share is ${REFERRAL_SHARE}.` }
];

const perks = [
  { id: 'perk-1', heading: 'Free cloud advice', body: "Talk to us when a client's cloud setup gets complicated." },
  { id: 'perk-2', heading: 'A direct line', body: 'Reach our senior people when something breaks.' },
  { id: 'perk-3', heading: 'Shared promotion', body: 'Your work shown in our case studies and joint campaigns.' }
];

const standards = [
  { id: 'standard-1', heading: 'Good work', body: 'Care about the quality your client ends up with.' },
  { id: 'standard-2', heading: 'Straight talk', body: 'Say it early when a plan or a date changes.' },
  { id: 'standard-3', heading: 'Kept dates', body: 'Hit the milestones we agree on together.' }
];

export function PartnershipPageView({ page }: PartnershipPageViewProps) {
  const whatsApp = useWhatsApp();
  const prices = priceLists(englishPagePrice(useLocale()));
  const [client, setClient] = useState('');
  const [need, setNeed] = useState(0);

  const section = (id: string) => page.sections.find((item) => item.id === id);
  const hero = section('hero');
  const cta = section('cta');
  // Without its own address in the CMS (or with the old default), the closing button opens WhatsApp.
  const closingHref = cta?.ctaHref && cta.ctaHref !== '/contact' ? cta.ctaHref : whatsApp(REFER_MESSAGE);
  const closing = (cta?.heading || 'Who should|we meet first?').split('|');
  const message = `${client.trim() ? `Hi Vanaila, I'd like to refer a client: ${client.trim()}.` : REFER_MESSAGE} ${needs[need].phrase} Can we talk?`;

  const promises = [
    { heading: section('perks-intro')?.heading || 'What you can ask of us', items: perks },
    { heading: section('standards-intro')?.heading || 'What we ask of you', items: standards }
  ];

  return (
    <main className="pg-partnership">
      <section className="b-hero b-hero--plain pa-top" data-tone="violet">
        <div className="b-hero__top pa-hero">
          <div className="b-col">
            <h1 className="b-h1 b-h1--mid">{plainHeading(hero?.heading || 'Know a business that needs software?')}</h1>
            <p className="b-lead">
              {hero?.body || `Introduce them to us. We quote it and build it, and you earn ${REFERRAL_SHARE}.`}
            </p>
            <a className="b-link" href="#ways">
              See the other two ways to partner
            </a>
          </div>
          <div className="b-card pa-intro" data-tone="white">
            <h2 className="b-h4">Write the introduction</h2>
            <label className="b-field">
              Who is it for?
              <input
                className="b-input"
                type="text"
                maxLength={120}
                placeholder="Business or owner's name"
                value={client}
                onChange={(event) => setClient(event.target.value)}
              />
            </label>
            <label className="b-field">
              What do they need?
              <select className="b-input" value={need} onChange={(event) => setNeed(Number(event.target.value))}>
                {needs.map((option, index) => (
                  <option key={option.label} value={index}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="b-well" aria-live="polite">
              {message}
            </p>
            <Action href={whatsApp(message)} track="Partnership introduction">
              Send it on WhatsApp
            </Action>
          </div>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-sec--edge b-stack" id="ways" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">{plainHeading(section('program-intro')?.heading || 'Three ways to work with us.')}</h2>
        </div>
        <div className="b-cols pa-ways">
          {ways.map((way) => (
            <article key={way.id} data-tone={way.tone}>
              <h3 className="b-h3">{plainHeading(section(way.id)?.heading || way.heading)}</h3>
              <p>{section(way.id)?.body || way.body}</p>
              <dl>
                <div>
                  <dt>You</dt>
                  <dd>{way.you}</dd>
                </div>
                <div>
                  <dt>We</dt>
                  <dd>{way.we}</dd>
                </div>
                <div>
                  <dt>You get</dt>
                  <dd>{way.get}</dd>
                </div>
              </dl>
              <Action href={whatsApp(way.message)} track={`Partnership: ${way.cta}`}>
                {way.cta}
              </Action>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-head">
          <h2 className="b-h2--big">Prices you can pass on.</h2>
          <p className="b-lead">Your client will ask what it costs. Now you can answer before the first meeting.</p>
        </div>
        <div className="b-two">
          {prices.map((list) => (
            <div key={list.heading}>
              <h3 className="b-h4">{plainHeading(list.heading)}</h3>
              <div className="b-rows">
                {list.rows.map(([name, price]) => (
                  <div className="b-row" key={name}>
                    <span>{name}</span>
                    <span>{price}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="b-note">
          Custom work gets a fixed quote before it starts, and the client owns the code. HRIS and LMS are lifetime
          licences, installed on premise.
        </p>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2">What happens after you introduce someone.</h2>
        </div>
        <ol className="b-steps">
          {steps.map((step) => (
            <li key={step.heading}>
              <h3 className="b-h4">{plainHeading(step.heading)}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          {promises.map((promise) => (
            <div className="b-col" key={promise.heading}>
              <h2 className="b-h2">{plainHeading(promise.heading)}</h2>
              <ul className="b-ticks">
                {promise.items.map((item) => (
                  <li key={item.id}>
                    <strong>{plainHeading(section(item.id)?.heading || item.heading)}</strong>
                    <br />
                    {section(item.id)?.body || item.body}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Closing
        tone="mango"
        title={
          <>
            {closing[0]}
            {closing[1] ? <br /> : null}
            {closing[1]}
          </>
        }
      >
        <Action href={closingHref} track="Partnership closing" className="b-btn b-btn--lg">
          {cta?.ctaLabel || 'Introduce a client'}
        </Action>
        <span>{cta?.body || 'A founder replies within 24 business hours.'}</span>
      </Closing>
    </main>
  );
}
