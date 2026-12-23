'use client';

import { useId, useState, type CSSProperties } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { servicePricesMillion } from '@/config/offers';

import './flowraze.css';

const views = [
  {
    question: 'Who do we call today?',
    title: 'Your lead list',
    text: 'Filter by status, source or date. Then message anyone on WhatsApp straight from their row.',
    image: '/flowraze/leads.png',
    alt: 'Flowraze lead list with status, source and a WhatsApp button on every row',
    // On phones the picture is cropped; the WhatsApp buttons are on the right.
    phonePosition: '100% 0'
  },
  {
    question: 'Which deals are close?',
    title: 'Your deals board',
    text: 'Every deal sits under its stage with its value and closing date. Drag it along when it moves.',
    image: '/flowraze/deals.png',
    alt: 'Flowraze deals board with columns from new to won and the total value of each column',
    phonePosition: '0 0'
  },
  {
    question: 'Where do deals get stuck?',
    title: 'Your sales funnel',
    text: 'See how many deals move on from each stage, and which stage they never leave.',
    image: '/flowraze/analytics.png',
    alt: 'Flowraze analytics showing how many deals pass from one sales stage to the next',
    phonePosition: '0 0'
  }
];

const inside = [
  { name: 'Follow-ups', text: 'Calls, notes and tasks stay on the lead, so a colleague can take over.' },
  { name: 'Campaigns', text: 'See which marketing brought the leads, and which of them became deals.' },
  { name: 'Team results', text: 'Leads assigned, deals won and revenue closed for each person.' },
  { name: 'Targets', text: 'Set the revenue goal and watch how far along you are.' },
  { name: 'Your data', text: 'Export it as CSV or PDF, or connect other software through the API.' }
];

const steps = [
  { title: 'Open your account', text: 'Sign up and invite your sales team.' },
  { title: 'Bring your leads', text: 'Import the list you already have, or type in the first few.' },
  { title: 'Move the first deal', text: 'Name the stages the way you do, then drag deals across the board.' }
];

const questions = [
  {
    ask: 'When does Flowraze open?',
    answer: "Soon. Message us on WhatsApp and we'll tell you when you can sign up."
  },
  {
    ask: 'What will it cost?',
    answer: "Trying it will be free. Tell us on WhatsApp how big your sales team is and we'll tell you what it costs from there."
  },
  { ask: 'Can I use our own sales stages?', answer: 'Yes. You can set up your own pipelines and name every stage.' },
  { ask: 'Can I take my data with me?', answer: 'Yes. Leads and deals export to CSV and PDF.' },
  {
    ask: 'Does it work with our other software?',
    answer:
      "Flowraze has an API and webhooks, so your developer can connect it. If you don't have a developer, ask us for a quote."
  }
];

function rupiah(million: number) {
  const [amount, unit] = million >= 1000 ? [million / 1000, 'billion'] : [million, 'million'];
  return `IDR ${amount.toLocaleString('en-US', { maximumFractionDigits: amount < 20 ? 1 : 0 })} ${unit}`;
}

function missedSales(sales: number) {
  if (sales < 1) return 'That is less than one sale a month, but it adds up.';
  const rounded = Math.round(sales);
  return `That is about ${rounded} ${rounded === 1 ? 'sale' : 'sales'} you never got to make.`;
}

type SliderProps = {
  label: string;
  value: number;
  shown: string;
  max: number;
  onChange: (value: number) => void;
};

function Slider({ label, value, shown, max, onChange }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="slide__top">
        <label htmlFor={id}>{label}</label>
        <strong aria-hidden="true">{shown}</strong>
      </div>
      <input
        id={id}
        type="range"
        min={1}
        max={max}
        value={value}
        aria-valuetext={shown}
        style={{ '--at': `${((value - 1) / (max - 1)) * 100}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function FlowrazePageView() {
  const whatsApp = useWhatsApp();
  const tellMe = whatsApp('Hi Vanaila, please tell me when Flowraze opens.');
  const [leads, setLeads] = useState(8);
  const [buyers, setBuyers] = useState(2);
  const [saleMillion, setSaleMillion] = useState(5);
  const [active, setActive] = useState(0);

  const sales = (leads * buyers) / 10;
  const view = views[active];

  return (
    <main className="pg-flowraze">
      <section className="b-hero hero" data-tone="mango">
        <div className="b-hero__top">
          <h1 className="b-h1">Always know who to call next.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">Leads stop going cold.</div>
            <p>Flowraze keeps every lead, deal and follow-up in one place, so your sales team works from the same list.</p>
            <strong className="b-price">Coming soon, free to try</strong>
            <Action href={tellMe} track="Flowraze hero">
              Tell me when it opens
            </Action>
          </div>
          <img
            className="b-screen"
            src="/flowraze/deals.png"
            alt="Flowraze deals board with stages from new to won and the value of each stage"
            width={1919}
            height={965}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec" data-tone="paper" id="cost">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">What do forgotten leads cost you?</h2>
            <p className="b-lead">Move the sliders to match a normal month. We start you on an example.</p>
            <div className="slides">
              <Slider label="Leads nobody followed up" value={leads} shown={`${leads} a month`} max={50} onChange={setLeads} />
              <Slider label="Buyers out of every 10 you call" value={buyers} shown={String(buyers)} max={10} onChange={setBuyers} />
              <Slider label="Average sale" value={saleMillion} shown={rupiah(saleMillion)} max={100} onChange={setSaleMillion} />
            </div>
          </div>
          <div className="b-card sum" data-tone="plum">
            <div role="status">
              <p>You could be missing</p>
              <strong>{rupiah(sales * saleMillion)}</strong>
              <p>a month. {missedSales(sales)}</p>
            </div>
            <Action href={tellMe} track="Flowraze estimator">
              Tell me when it opens
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="violet" id="tour">
        <h2 className="b-h2--big">Get Monday&apos;s answers in one look.</h2>
        <div className="tour">
          <div className="tour__ask">
            <div role="group" aria-label="Choose a question" className="b-pills">
              {views.map((item, index) => (
                <button
                  key={item.question}
                  type="button"
                  className="b-pill"
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                >
                  {item.question}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="tour__say">
              <h3 className="b-h3">{view.title}</h3>
              <p>{view.text}</p>
            </div>
          </div>
          <img
            src={view.image}
            alt={view.alt}
            width={1920}
            height={963}
            loading="lazy"
            decoding="async"
            data-cursor="view"
            style={{ '--phone': view.phonePosition } as CSSProperties}
          />
        </div>
      </section>

      <section className="b-sec" data-tone="paper" id="inside">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">The rest of the sales job is in there too.</h2>
            <p className="b-lead">Your team stops keeping its own private spreadsheets.</p>
          </div>
          <dl className="rows">
            {inside.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="b-cols two">
        <article data-tone="pink">
          <h2 className="b-h2">Flowraze fits if</h2>
          <ul className="b-ticks">
            <li>leads arrive from more than one place</li>
            <li>two or more people sell for you</li>
            <li>you follow up on WhatsApp</li>
            <li>your forecast lives in someone&apos;s head</li>
          </ul>
          <Action href={tellMe} track="Flowraze fit">
            Tell me when it opens
          </Action>
        </article>
        <article data-tone="sky">
          <h2 className="b-h2">Go custom if</h2>
          <ul className="b-ticks">
            <li>your sales process follows its own rules</li>
            <li>you need it joined to your stock or orders</li>
            <li>you want to own the code</li>
          </ul>
          <p>
            Custom business tools start at IDR&nbsp;{servicePricesMillion['service-custom-business-tools']}&nbsp;million,
            with a fixed quote before work starts.
          </p>
          <Action
            href={whatsApp('Hi Vanaila, I need a custom sales tool. Our process is: ')}
            track="Flowraze custom quote"
            className="b-btn b-btn--line"
          >
            Ask for a custom quote
          </Action>
        </article>
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="start">
        <div className="top">
          <h2 className="b-h2--big">Starting will take three steps.</h2>
          <strong className="b-price">Coming soon</strong>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as CSSProperties}>
          {steps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h3">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec" data-tone="paper" id="questions">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">Fair questions.</h2>
            <p className="b-lead">Is yours missing? A founder replies within 24&nbsp;business&nbsp;hours.</p>
            <Action
              href={whatsApp('Hi Vanaila, I have a question about Flowraze.')}
              track="Flowraze question"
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

      <Closing tone="mango" title="Who should you call next?">
        <Action href={tellMe} track="Flowraze closing" className="b-btn b-btn--lg">
          Tell me when it opens
        </Action>
        <span>Flowraze is coming soon.</span>
      </Closing>
    </main>
  );
}
