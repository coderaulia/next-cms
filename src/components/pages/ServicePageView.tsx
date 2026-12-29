'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { clientSites } from '@/config/client-sites';
import { invitationPlans, rupiah } from '@/config/invitation-plans';
import { priceInMillions, productPrices, servicePricesMillion } from '@/config/offers';
import { serviceEstimator } from '@/config/service-estimator';
import { templateAsset } from '@/config/template-asset';
import type { LandingPage } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { ConceptSiteCards } from './ConceptSites';
import { plainHeading } from './sectionContent';
import { VideoCovers } from './VideoSamples';

import './services.css';

type ServicePageViewProps = {
  page: LandingPage;
};

type EstimatorCopy = { label: string; need: string; plans: string[]; features: string[] };
type CardCopy = { name: string; text: string; link: string; alt: string };

// Same order as service.cards in messages/*.json.
const cardLooks: Array<{ tone: Tone; href: string; price: number | string; image?: string; position?: string; covers?: boolean }> = [
  { tone: 'mango', href: '/website-development', price: servicePricesMillion['service-website-development'], image: templateAsset('/templates-static/previews/selasar.jpg'), position: 'top' },
  { tone: 'coral', href: '/secure-online-shops', price: servicePricesMillion['service-secure-online-shops'], image: '/portfolio/Greenretech.jpg', position: 'center 55%' },
  { tone: 'violet', href: '/custom-business-tools', price: servicePricesMillion['service-custom-business-tools'] },
  { tone: 'magenta', href: '/ai-for-business', price: servicePricesMillion['service-ai-for-business'] },
  { tone: 'sky', href: '/mobile-business-app', price: servicePricesMillion['service-mobile-business-app'] },
  { tone: 'pink', href: '/official-business-email', price: servicePricesMillion['service-official-business-email'] },
  { tone: 'plum', href: '/marketing-videos', price: servicePricesMillion['service-marketing-videos'], covers: true },
  { tone: 'violet', href: '/wedding-invitations', price: rupiah(invitationPlans[0].price), image: '/invitations/renda/share.jpg', position: 'center' }
];

export function ServicePageView({ page }: ServicePageViewProps) {
  const t = useTranslations('service');
  const locale = useLocale();
  const english = locale === 'en';
  const price = english ? priceInMillions.en : priceInMillions.id;
  const whatsApp = useWhatsApp();
  const cards = t.raw('cards') as CardCopy[];
  const steps = t.raw('steps') as Array<{ title: string; text: string }>;
  const faq = t.raw('faq') as Array<{ q: string; a: string }>;
  // The CMS holds one language, so its texts lead on the English page only.
  const intro = english ? page.sections[0] : undefined;

  const ready = [
    { key: 'psikotest', href: '/psikotest', price: t('monthly', { price: price(productPrices.psikotestMonthlyMillion) }) },
    { key: 'hris', href: '/hris', price: t('lifetime', { price: price(productPrices.hrisLifetimeMillion) }) },
    { key: 'flowraze', href: '/flowraze', price: t('comingSoon') },
    { key: 'lms', href: '/lms', price: t('lifetime', { price: price(productPrices.lmsLifetimeMillion) }) }
  ] as const;

  return (
    <main className="pg-services">
      <section className="b-hero b-hero--plain" data-tone="plum">
        <div className="b-hero__top">
          <h1 className="b-h1">{plainHeading(intro?.heading || t('title'))}</h1>
          <p className="b-lead">{intro?.body || t('lead')}</p>
        </div>
        <Estimator />
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="services">
        <h2 className="b-h2--big">{t('cardsHeading')}</h2>
        <div className="sx-grid">
          {cards.map((card, index) => {
            const look = cardLooks[index];
            return (
              <Link key={look.href} className="b-card" data-tone={look.tone} href={look.href}>
                <h3 className="b-h2">{card.name}</h3>
                <p>{card.text}</p>
                <strong className="b-price">{t('fromPrice', { price: typeof look.price === 'string' ? look.price : price(look.price, `service-${look.href.slice(1)}`) })}</strong>
                <span className="b-link">{card.link}</span>
                {look.image ? <img src={look.image} alt={card.alt} style={{ objectPosition: look.position }} loading="lazy" decoding="async" /> : null}
                {look.covers ? <VideoCovers /> : null}
              </Link>
            );
          })}
        </div>
      </section>

      <TemplateSpotlight place="Services" first="selasar" />

      <section className="b-sec b-stack" data-tone="white">
        <h2 className="b-h2">{t('stepsHeading')}</h2>
        <ol className="b-steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h4">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec" data-tone="mango">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">{t('readyHeading')}</h2>
            <p className="b-lead">{t('readyText')}</p>
          </div>
          <div className="b-rows">
            {ready.map((item) => (
              <Link key={item.key} className="b-row" href={item.href}>
                <span>{t(`ready.${item.key}`)}</span>
                <span>{item.price}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="paper">
        <h2 className="b-h2">{t('workHeading')}</h2>
        <div className="b-cards sx-work">
          <figure className="b-quote" data-tone="pink">
            <blockquote>“{t('quote')}”</blockquote>
            <figcaption>
              <strong>{t('quoteName')}</strong>
              <span>{t('quoteRole')}</span>
            </figcaption>
          </figure>
          <article className="b-col">
            <img className="b-pic" src="/portfolio/rumah-psikologi.jpg" alt={t('workAlt')} loading="lazy" decoding="async" />
            <h3 className="b-h4">{t('workTitle')}</h3>
            <p>{t('workText')}</p>
            <Link className="b-link" href="/portfolio">
              {t('workAll')}
            </Link>
          </article>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="sky" id="concepts">
        <div className="b-head">
          <h2 className="b-h2--big">{t('conceptHeading')}</h2>
          <p className="b-lead">{t('conceptText')}</p>
        </div>
        <ConceptSiteCards sites={clientSites.filter((site) => site.concept)} />
        <div className="b-card cs-free" data-tone="white">
          <div>
            <h3 className="b-h3">{t('hostingHeading')}</h3>
            <p>{t('hostingText')}</p>
          </div>
          <Action href="/website-development#concepts" track="Services free hosting">
            {t('hostingCta')}
          </Action>
        </div>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two">
          <h2 className="b-h2">{t('faqHeading')}</h2>
          <div className="b-faq">
            {faq.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="violet" title={t('closingTitle')}>
        <Action href={whatsApp(t('closingMessage'))} track="Services closing" className="b-btn b-btn--lg">
          {t('closingCta')}
        </Action>
        <span>{t('closingNote')}</span>
      </Closing>
    </main>
  );
}

/** Shows the smallest plan that already includes every picked feature. It never prices a single feature. */
function Estimator() {
  const t = useTranslations('service');
  const writePrice = useLocale() === 'en' ? priceInMillions.en : priceInMillions.id;
  const whatsApp = useWhatsApp();
  const copy = t.raw('estimator') as EstimatorCopy[];
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);

  const service = copy[active];
  const { id, prices, features } = serviceEstimator[active];
  const inMillions = (million: number) => writePrice(million, id === 'email' ? 'service-official-business-email' : undefined);
  const names = (indexes: number[]) => indexes.map((index) => service.features[index]).join(', ');
  const included = picked.filter((index) => features[index] !== null);
  const extras = picked.filter((index) => features[index] === null);
  const plan = Math.max(0, ...included.map((index) => features[index] ?? 0));
  const amount = prices[plan];
  const price = amount === null ? t('customQuote') : inMillions(amount);
  const summary = { service: service.need, plan: service.plans[plan], price: amount === null ? price : t('fromPrice', { price: inMillions(amount) }) };
  const message = picked.length ? t('messageWith', { ...summary, features: names(picked) }) : t('message', summary);

  return (
    <div className="b-two sx-est">
      <div className="sx-ask">
        <h2 className="b-h4" id="estimator-service">
          {t('pickOne')}
        </h2>
        <div role="group" aria-labelledby="estimator-service" className="b-pills">
          {copy.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className="b-pill"
              aria-pressed={index === active}
              onClick={() => {
                setActive(index);
                setPicked([]);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <h2 className="b-h4" id="estimator-features">
          {t('whatDo')}
        </h2>
        <div role="group" aria-labelledby="estimator-features" className="b-pills">
          {service.features.map((feature, index) => (
            <button
              key={feature}
              type="button"
              className="b-pill"
              aria-pressed={picked.includes(index)}
              onClick={() =>
                setPicked((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index].sort((a, b) => a - b)))
              }
            >
              {feature}
            </button>
          ))}
        </div>
      </div>
      <div className="b-card" data-tone="white">
        <div aria-live="polite" className="sx-result">
          <div>
            <h2 className="b-h3">{service.plans[plan]}</h2>
            <p className="sx-price">
              <span>{amount === null ? t('pricedForYou') : t('from')}</span> {price}
            </p>
          </div>
          {picked.length ? (
            <dl>
              {included.length ? (
                <div>
                  <dt>{t('inPlan')}</dt>
                  <dd>{names(included)}</dd>
                </div>
              ) : null}
              {extras.length ? (
                <div>
                  <dt>{t('extra')}</dt>
                  <dd>{names(extras)}</dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="b-well">{t('hint')}</p>
          )}
        </div>
        <Action href={whatsApp(message)} track={`Services estimator: ${serviceEstimator[active].id}`}>
          {t('send')}
        </Action>
        <p className="b-note">{amount === null ? t('noteCustom') : t('note')}</p>
      </div>
    </div>
  );
}
