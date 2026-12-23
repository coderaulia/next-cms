'use client';

import { useId, useState, type CSSProperties } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { flowrazeCopy } from '@/content/flowraze';
import { useCopy } from '@/i18n/pageCopy';

import './flowraze.css';

// Texts are in src/content/flowraze.ts, in the same order.
const viewLooks = [
  // On phones the picture is cropped; the WhatsApp buttons are on the right.
  { image: '/flowraze/leads.png', phonePosition: '100% 0' },
  { image: '/flowraze/deals.png', phonePosition: '0 0' },
  { image: '/flowraze/analytics.png', phonePosition: '0 0' }
];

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
  const t = useCopy(flowrazeCopy);
  const tellMe = whatsApp(t.tellMeMessage);
  const [leads, setLeads] = useState(8);
  const [buyers, setBuyers] = useState(2);
  const [saleMillion, setSaleMillion] = useState(5);
  const [active, setActive] = useState(0);

  const sales = (leads * buyers) / 10;
  const view = { ...viewLooks[active], ...t.tour.views[active] };

  return (
    <main className="pg-flowraze">
      <section className="b-hero hero" data-tone="mango">
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">{t.hero.accent}</div>
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={tellMe} track="Flowraze hero">
              {t.tellMe}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/flowraze/deals.png"
            alt={t.hero.alt}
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
            <h2 className="b-h2--big">{t.cost.heading}</h2>
            <p className="b-lead">{t.cost.lead}</p>
            <div className="slides">
              <Slider label={t.cost.leads} value={leads} shown={t.cost.leadsValue(leads)} max={50} onChange={setLeads} />
              <Slider label={t.cost.buyers} value={buyers} shown={String(buyers)} max={10} onChange={setBuyers} />
              <Slider label={t.cost.sale} value={saleMillion} shown={t.cost.rupiah(saleMillion)} max={100} onChange={setSaleMillion} />
            </div>
          </div>
          <div className="b-card sum" data-tone="plum">
            <div role="status">
              <p>{t.cost.missing}</p>
              <strong>{t.cost.rupiah(sales * saleMillion)}</strong>
              <p>
                {t.cost.perMonth} {t.cost.missed(sales)}
              </p>
            </div>
            <Action href={tellMe} track="Flowraze estimator">
              {t.tellMe}
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="violet" id="tour">
        <h2 className="b-h2--big">{t.tour.heading}</h2>
        <div className="tour">
          <div className="tour__ask">
            <div role="group" aria-label={t.tour.label} className="b-pills">
              {t.tour.views.map((item, index) => (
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
            <h2 className="b-h2--big">{t.inside.heading}</h2>
            <p className="b-lead">{t.inside.lead}</p>
          </div>
          <dl className="rows">
            {t.inside.items.map((item) => (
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
          <h2 className="b-h2">{t.fits.heading}</h2>
          <ul className="b-ticks">
            {t.fits.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <Action href={tellMe} track="Flowraze fit">
            {t.tellMe}
          </Action>
        </article>
        <article data-tone="sky">
          <h2 className="b-h2">{t.custom.heading}</h2>
          <ul className="b-ticks">
            {t.custom.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p>{t.custom.price}</p>
          <Action
            href={whatsApp(t.custom.message)}
            track="Flowraze custom quote"
            className="b-btn b-btn--line"
          >
            {t.custom.cta}
          </Action>
        </article>
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="start">
        <div className="top">
          <h2 className="b-h2--big">{t.start.heading}</h2>
          <strong className="b-price">{t.start.price}</strong>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as CSSProperties}>
          {t.start.steps.map((step) => (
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
            <h2 className="b-h2--big">{t.faq.heading}</h2>
            <p className="b-lead">{t.faq.lead}</p>
            <Action
              href={whatsApp(t.faq.message)}
              track="Flowraze question"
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

      <Closing tone="mango" title={t.closing.title}>
        <Action href={tellMe} track="Flowraze closing" className="b-btn b-btn--lg">
          {t.tellMe}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
