'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { priceInMillions, productPrices } from '@/config/offers';
import type { LandingPage } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { paragraphs, plainHeading } from './sectionContent';

import './about.css';

type AboutPageViewProps = {
  page: LandingPage;
};

// Same order as about.products in messages/*.json.
const productLooks: Array<{ tone: Tone; href: string; price: 'monthly' | 'lifetime' | 'soon' | 'free'; amount?: number }> = [
  { tone: 'violet', href: '/psikotest', price: 'monthly', amount: productPrices.psikotestMonthlyMillion },
  { tone: 'coral', href: '/hris', price: 'lifetime', amount: productPrices.hrisLifetimeMillion },
  { tone: 'mango', href: '/flowraze', price: 'soon' },
  { tone: 'sky', href: '/lms', price: 'lifetime', amount: productPrices.lmsLifetimeMillion },
  { tone: 'pink', href: '/atelier', price: 'free' },
  { tone: 'ink', href: '/vanailachat', price: 'free' },
  { tone: 'magenta', href: '/muzikplayer', price: 'free' }
];

export function AboutPageView({ page }: AboutPageViewProps) {
  const t = useTranslations('about');
  const locale = useLocale();
  const price = locale === 'id' ? priceInMillions.id : priceInMillions.en;
  const whatsApp = useWhatsApp();
  const [active, setActive] = useState(0);

  // The CMS holds one language: its texts lead in English, the translations lead elsewhere.
  const section = (id: string) => (locale === 'en' ? page.sections.find((item) => item.id === id) : undefined);
  const hero = section('about-hero');
  const story = section('about-story');
  const cta = section('about-cta');

  const products = t.raw('products') as Array<{ name: string; line: string }>;
  const questions = t.raw('questions') as Array<{ ask: string; head: string; text: string }>;
  const answer = questions[active];
  const facts = t.raw('facts') as Array<{ label: string; value: string }>;
  const founderPath = t.raw('founderPath') as Array<{ when: string; what: string }>;
  // Without its own address in the CMS (or with the old default), the closing button opens WhatsApp.
  const closingHref = cta?.ctaHref && cta.ctaHref !== '/contact' ? cta.ctaHref : whatsApp(t('message'));
  const closing = (cta?.heading || t('closingTitle')).split('|');

  return (
    <main className="pg-about">
      <section className="b-hero b-hero--plain" data-tone="lilac">
        <div className="b-hero__top">
          <h1 className="b-h1">{plainHeading(hero?.heading || t('title'))}</h1>
          <div className="ab-intro">
            <p className="b-lead">{hero?.body || t('intro')}</p>
            <div className="b-btns">
              <Action href={whatsApp(t('message'))} track="About hero" className="b-btn b-btn--lg">
                {t('askFounder')}
              </Action>
              <Action href="/service" track="About hero services" className="b-btn b-btn--lg b-btn--line">
                {t('seeServices')}
              </Action>
            </div>
          </div>
        </div>
        <Corners />
      </section>

      <section className="ab-tiles" aria-label={t('productsLabel')}>
        {products.map((product, index) => {
          const look = productLooks[index];
          return (
            <Link key={product.name} href={look.href} data-tone={look.tone}>
              <h2 className="b-h3">{product.name}</h2>
              <p>{product.line}</p>
              <strong>{t(`price.${look.price}`, { amount: look.amount ? price(look.amount) : '' })}</strong>
            </Link>
          );
        })}
      </section>

      <section className="b-sec" data-tone="white">
        <div className="ab-why">
          <div className="b-col">
            <h2 className="b-h2--big">{plainHeading(story?.heading || t('storyHeading'))}</h2>
            {paragraphs(story?.body || t('storyBody')).map((text) => (
              <p className="b-lead" key={text}>
                {text}
              </p>
            ))}
            <Link className="b-link" href={story?.ctaHref || '/portfolio'}>
              {story?.ctaLabel || t('storyLink')}
            </Link>
          </div>
          <figure className="b-quote" data-tone="pink">
            <blockquote>“{t('quote')}”</blockquote>
            <figcaption>
              <strong>{t('quoteName')}</strong>
              <span>{t('quoteRole')}</span>
            </figcaption>
          </figure>
          <img
            className="b-pic"
            src="/portfolio/maza.jpg"
            alt={t('storyImageAlt')}
            width={800}
            height={683}
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className="b-sec" data-tone="coral" id="founder">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <p>
              <span className="b-serif ab-founder">{t('founderName')}</span>
              <strong>{t('founderRole')}</strong>
            </p>
            <h2 className="b-h2">{t('founderHeading')}</h2>
            <p className="b-lead">{t('founderBody')}</p>
            <Action href={whatsApp(t('founderMessage'))} track="About founder">
              {t('founderCta')}
            </Action>
          </div>
          <dl className="b-card ab-path" data-tone="white">
            {founderPath.map((step) => (
              <div key={step.when}>
                <dt>{step.when}</dt>
                <dd>{step.what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-head">
          <h2 className="b-h2--big">{t('askHeading')}</h2>
          <p className="b-lead">{t('askBody')}</p>
        </div>
        <div className="ab-ask">
          <div className="ab-qs" role="group" aria-label={t('askLabel')}>
            {questions.map((question, index) => (
              <button key={question.ask} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
                {question.ask}
              </button>
            ))}
          </div>
          <div className="b-card ab-answer" data-tone="mango">
            <div aria-live="polite">
              <div className="b-serif">{answer.head}</div>
              <p className="b-lead">{answer.text}</p>
            </div>
            <Action href={whatsApp(t('followUpMessage', { question: answer.ask }))} track="About question">
              {t('followUp')}
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2">{t('factsHeading')}</h2>
            <p className="b-lead">{t('factsBody')}</p>
          </div>
          <dl className="b-rows ab-facts">
            {facts.map((fact) => (
              <div className="b-row" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className="b-row">
              <dt>{t('emailLabel')}</dt>
              <dd>
                <a className="b-link" href="mailto:care@vanaila.com">
                  care@vanaila.com
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Closing
        tone="violet"
        title={
          <>
            {closing[0]}
            {closing[1] ? <br /> : null}
            {closing[1]}
          </>
        }
      >
        <Action href={closingHref} track="About closing" className="b-btn b-btn--lg">
          {cta?.ctaLabel || t('closingCta')}
        </Action>
        <span>{cta?.body || t('closingNote')}</span>
      </Closing>
    </main>
  );
}
