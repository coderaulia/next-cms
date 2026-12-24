'use client';

import { useLocale } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Action, Closing, Corners, useWhatsApp } from '@/components/brand';
import { templateGroups, type TemplateMetadata } from '@/components/templates/registry';
import { englishPagePrice, servicePricesMillion } from '@/config/offers';
import { templateAsset } from '@/config/template-asset';
import { Link } from '@/i18n/navigation';

import './templates.css';

type TemplatesPageViewProps = {
  templates: TemplateMetadata[];
  /** The filter that is on when the page opens. */
  initialGroup?: Group | null;
};

type Group = (typeof templateGroups)[number];

const FIRST_SHOWN = 8;
const SUGGESTED = 'dapur-bunda';

const heroPictures = [
  { slug: 'senyum-klinik', alt: 'Website design for a dental clinic' },
  { slug: 'kopi-senja', alt: 'Website design for a coffee roastery' },
  { slug: 'iron-fit', alt: 'Website design for a gym' }
];

/** This page is in English for everyone; the prices follow the visitor's language. */
function pricedCopy(price: (amount: number) => string) {
  const appPrice = price(servicePricesMillion['service-mobile-business-app']);
  const landingPrice = price(servicePricesMillion['service-website-development']);
  const shopPrice = price(servicePricesMillion['service-secure-online-shops']);

  const needs = [
    { label: 'One landing page', price: `from ${landingPrice}`, words: 'one landing page' },
    { label: 'A site with more pages', price: 'fixed quote', words: 'a site with more pages' },
    { label: 'An online shop', price: `from ${shopPrice}`, words: 'an online shop' }
  ];
  const appNeeds = [
    { label: 'An app for my customers', price: `from ${appPrice}`, words: 'an app for my customers' },
    { label: 'An app for my team', price: `from ${appPrice}`, words: 'an app for my team' },
    { label: 'App and website together', price: 'fixed quote', words: 'an app and a website' }
  ];

  const questions = [
    {
      ask: `What do I get for ${landingPrice}?`,
      answer:
        'One landing page based on the design you pick. More pages, a shop or special features are quoted first, so you know the full price before we start.'
    },
    {
      ask: 'Are the mobile apps ready to use?',
      answer: `They are working samples, so you can feel how yours could behave. We build your app for iPhone and Android with your own content and features, from ${appPrice}.`
    },
    {
      ask: 'Can the colours and pictures change?',
      answer:
        'Yes. The design is a starting point. We change the name, words, pictures and colours to match your business.'
    },
    {
      ask: 'Can my design become an online shop?',
      answer: `Yes. A shop for a small business starts at ${shopPrice}. The price goes up with the features you add.`
    },
    {
      ask: 'Are the businesses in the designs real?',
      answer:
        'No. The names, prices, reviews and numbers are samples. Yours shows only what is true for you.'
    }
  ];

  return { appPrice, landingPrice, needs, appNeeds, questions };
}

export function TemplatesPageView({ templates, initialGroup = null }: TemplatesPageViewProps) {
  const whatsApp = useWhatsApp();
  const locale = useLocale();
  const { appPrice, landingPrice, needs, appNeeds, questions } = useMemo(() => pricedCopy(englishPagePrice(locale)), [locale]);
  const [group, setGroup] = useState<Group | null>(initialGroup);
  const [showAll, setShowAll] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [need, setNeed] = useState(0);
  const [business, setBusiness] = useState('');
  const gridRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<HTMLHeadingElement>(null);

  const matching = useMemo(
    () => (group ? templates.filter((template) => template.group === group) : templates),
    [templates, group]
  );
  const shown = showAll ? matching : matching.slice(0, FIRST_SHOWN);
  const hidden = matching.length - shown.length;
  const choice =
    templates.find((template) => template.slug === (picked ?? SUGGESTED)) ?? templates[0];

  // The "show more" button disappears, so keyboard users continue at the first design it added.
  useEffect(() => {
    if (showAll) gridRef.current?.querySelectorAll('button')[FIRST_SHOWN]?.focus({ preventScroll: true });
  }, [showAll]);

  const options = choice?.group === 'Mobile apps' ? appNeeds : needs;

  const choose = (slug: string) => {
    setPicked(slug);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pickRef.current?.focus({ preventScroll: true });
    pickRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  const name = business.trim();
  const message = choice
    ? `Hi Vanaila, I want the ${choice.name} design for ${options[need].words}.${name ? ` My business is called ${name}.` : ''}`
    : '';

  return (
    <main className="pg-templates">
      <section className="b-hero b-hero--plain" data-tone="mango" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top tpl-top">
          <h1 className="b-h1">
            Pick a design.
            <br />
            We make it yours.
          </h1>
          <div className="b-col">
            <p className="b-lead">
              Choose from {templates.length} designs for websites and mobile apps. We build yours with your name, your words and your
              pictures, and you own the code.
            </p>
            <strong className="b-price">Landing pages from {landingPrice}, apps from {appPrice}</strong>
            <Action href="#designs" track="Templates hero" className="b-btn b-btn--lg">
              See the designs
            </Action>
          </div>
        </div>
        <div className="tpl-trio">
          {heroPictures.map(({ slug, alt }, index) => (
            <img
              key={slug}
              src={templateAsset(`/templates-static/previews/${slug}.jpg`)}
              alt={alt}
              width={1440}
              height={900}
              {...(index === 1 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
            />
          ))}
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="paper" id="designs">
        <div className="b-head">
          <h2 className="b-h2">What kind of business is it for?</h2>
          <div role="group" aria-label="Filter designs by business" className="b-pills">
            {[null, ...templateGroups].map((option) => (
              <button
                key={option ?? 'all'}
                type="button"
                className="b-pill"
                aria-pressed={option === group}
                onClick={() => setGroup(option)}
              >
                {option ?? 'All designs'}{' '}
                <span className="tpl-n">
                  {option ? templates.filter((template) => template.group === option).length : templates.length}
                </span>
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            Showing {shown.length} of {matching.length} designs
          </p>
        </div>

        <div className="b-cards tpl-grid" ref={gridRef}>
          {shown.map((template) => {
            const isPicked = template.slug === picked;
            return (
              <article key={template.slug} className="b-card tpl-card" data-tone="white">
                <Link href={`/templates/${template.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="view">
                  <img src={templateAsset(template.previewImage)} alt="" width={1440} height={900} loading="lazy" decoding="async" />
                </Link>
                <h3 className="b-h4">
                  {template.name} <span>{template.trade}</span>
                </h3>
                <p>{template.description}</p>
                <div className="tpl-do">
                  <button type="button" className="b-pill" aria-pressed={isPicked} onClick={() => choose(template.slug)}>
                    {isPicked ? 'Chosen' : 'Choose this one'}
                    <span className="sr-only"> {template.name}</span>
                  </button>
                  <Link className="b-link" href={`/templates/${template.slug}`}>
                    See it live<span className="sr-only"> {template.name}</span>
                  </Link>
                </div>
              </article>
            );
          })}
          <article className="b-card tpl-none" data-tone="pink">
            <h3 className="b-h3">None of these fit?</h3>
            <p>Tell us what your business does. We can design your website or app from scratch and quote it before we start.</p>
            <Action
              href={whatsApp('Hi Vanaila, I looked at the templates but I need my own design. My business is:')}
              track="Templates own design"
            >
              Describe your business
            </Action>
          </article>
        </div>

        {hidden > 0 ? (
          <button type="button" className="b-btn b-btn--lg tpl-more" onClick={() => setShowAll(true)}>
            Show {hidden} more designs
          </button>
        ) : null}
      </section>

      {choice ? (
        <section className="b-sec" data-tone="plum" id="yours">
          <div className="b-two b-two--mid">
            <div className="b-col tpl-pick">
              <h2 className="b-h2--big" ref={pickRef} tabIndex={-1}>
                {picked ? `Your pick: ${choice.name}.` : `Start with ${choice.name}?`}
              </h2>
              <img
                src={templateAsset(choice.previewImage)}
                alt={`${choice.name} design`}
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <a className="b-link" href="#designs">
                Choose another design
              </a>
            </div>
            <div className="b-card tpl-ask" data-tone="white">
              <h3 className="b-h4" id="tpl-need">
                What do you need?
              </h3>
              <div role="group" aria-labelledby="tpl-need" className="tpl-opts">
                {options.map(({ label, price }, index) => (
                  <button
                    key={label}
                    type="button"
                    className="b-pill"
                    aria-pressed={index === need}
                    onClick={() => setNeed(index)}
                  >
                    <span>{label}</span> <span>{price}</span>
                  </button>
                ))}
              </div>
              <label className="b-field">
                Your business name
                <input
                  className="b-input"
                  type="text"
                  placeholder="For example, Dapur Bu Rini"
                  autoComplete="organization"
                  maxLength={80}
                  value={business}
                  onChange={(event) => setBusiness(event.target.value)}
                />
              </label>
              <div className="b-well" aria-live="polite">
                {message}
              </div>
              <Action href={whatsApp(message)} track={`Templates pick: ${choice.name}`}>
                Send this on WhatsApp
              </Action>
            </div>
          </div>
        </section>
      ) : null}

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2">From picture to your own.</h2>
        </div>
        <ol className="b-steps">
          <li>
            <h3 className="b-h4">Choose a design</h3>
            <p>Send us its name on WhatsApp. Torn between two? Send both.</p>
          </li>
          <li>
            <h3 className="b-h4">Agree on the price</h3>
            <p>Tell us which pages and features you need. You get a fixed quote before work starts.</p>
          </li>
          <li>
            <h3 className="b-h4">Send your content</h3>
            <p>Your logo, words and pictures replace the samples in the design.</p>
          </li>
          <li>
            <h3 className="b-h4">Own the result</h3>
            <p>Your website or app is yours to keep, with its code.</p>
          </li>
        </ol>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <h2 className="b-h2">Before you choose.</h2>
          <div className="b-faq">
            {questions.map(({ ask, answer }, index) => (
              <details key={ask} open={index === 0}>
                <summary>{ask}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="mango" title="Found one you like?">
        <Action
          href={whatsApp(picked ? message : 'Hi Vanaila, I found a design I like:')}
          track="Templates closing"
          className="b-btn b-btn--lg"
        >
          Send us your pick
        </Action>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
