'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { partnershipCopy } from '@/content/partnership';
import type { LandingPage } from '@/features/cms/types';
import { useCopy } from '@/i18n/pageCopy';
import { plainHeading } from './sectionContent';

import './partnership.css';

type PartnershipPageViewProps = {
  page: LandingPage;
};

const wayTones: Tone[] = ['pink', 'mango', 'sky'];

export function PartnershipPageView({ page }: PartnershipPageViewProps) {
  const whatsApp = useWhatsApp();
  const locale = useLocale();
  const t = useCopy(partnershipCopy);
  const [client, setClient] = useState('');
  const [need, setNeed] = useState(0);

  // The CMS holds the English texts; the Indonesian ones are in src/content/partnership.ts.
  const section = (id: string) => (locale === 'id' ? undefined : page.sections.find((item) => item.id === id));
  const hero = section('hero');
  const cta = section('cta');
  // Without its own address in the CMS (or with the old default), the closing button opens WhatsApp.
  const chosenHref = page.sections.find((item) => item.id === 'cta')?.ctaHref;
  const closingHref = chosenHref && chosenHref !== '/contact' ? chosenHref : whatsApp(t.intro.refer);
  const closing = (cta?.heading || t.closing.title).split('|');
  const message = t.intro.message(client.trim(), t.intro.needs[need].phrase);

  const promises = [
    { heading: section('perks-intro')?.heading || t.perksHeading, items: t.perks },
    { heading: section('standards-intro')?.heading || t.standardsHeading, items: t.standards }
  ];

  return (
    <main className="pg-partnership">
      <section className="b-hero b-hero--plain pa-top" data-tone="violet">
        <div className="b-hero__top pa-hero">
          <div className="b-col">
            <h1 className="b-h1 b-h1--mid">{plainHeading(hero?.heading || t.title)}</h1>
            <p className="b-lead">{hero?.body || t.lead}</p>
            <a className="b-link" href="#ways">
              {t.otherWays}
            </a>
          </div>
          <div className="b-card pa-intro" data-tone="white">
            <h2 className="b-h4">{t.intro.heading}</h2>
            <label className="b-field">
              {t.intro.who}
              <input
                className="b-input"
                type="text"
                maxLength={120}
                placeholder={t.intro.whoExample}
                value={client}
                onChange={(event) => setClient(event.target.value)}
              />
            </label>
            <label className="b-field">
              {t.intro.what}
              <select className="b-input" value={need} onChange={(event) => setNeed(Number(event.target.value))}>
                {t.intro.needs.map((option, index) => (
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
              {t.intro.send}
            </Action>
          </div>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-sec--edge b-stack" id="ways" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">{plainHeading(section('program-intro')?.heading || t.waysHeading)}</h2>
        </div>
        <div className="b-cols pa-ways">
          {t.ways.map((way, index) => (
            <article key={way.id} data-tone={wayTones[index]}>
              <h3 className="b-h3">{plainHeading(section(way.id)?.heading || way.heading)}</h3>
              <p>{section(way.id)?.body || way.body}</p>
              <dl>
                <div>
                  <dt>{t.you}</dt>
                  <dd>{way.you}</dd>
                </div>
                <div>
                  <dt>{t.we}</dt>
                  <dd>{way.we}</dd>
                </div>
                <div>
                  <dt>{t.get}</dt>
                  <dd>{way.get}</dd>
                </div>
              </dl>
              <Action href={whatsApp(way.message)} track={`Partnership: ${partnershipCopy.en.ways[index].cta}`}>
                {way.cta}
              </Action>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-head">
          <h2 className="b-h2--big">{t.prices.heading}</h2>
          <p className="b-lead">{t.prices.lead}</p>
        </div>
        <div className="b-two">
          {t.prices.lists.map((list) => (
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
        <p className="b-note">{t.prices.note}</p>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2">{t.stepsHeading}</h2>
        </div>
        <ol className="b-steps">
          {t.steps.map((step) => (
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
          {cta?.ctaLabel || t.closing.cta}
        </Action>
        <span>{cta?.body || t.closing.note}</span>
      </Closing>
    </main>
  );
}
