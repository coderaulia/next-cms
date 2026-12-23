'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';

import { Action, Closing, Corners, HeroCut, useWhatsApp } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { servicePricesMillion } from '@/config/offers';
import { million, servicePages, type ServicePageConfig } from '@/config/service-pages';
import { isServiceDetailPageId } from '@/config/site-profile';
import type { LandingPage, PageSection, PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { isOwnProject, ownProjectPage } from './listing';
import { plainHeading } from './sectionContent';
import './service-detail.css';

type ServiceDetailPageViewProps = {
  page: LandingPage;
  portfolioProjects?: PortfolioProject[];
};

type Choice = { label: string; plan: string };

const lines = (value: string) => value.split(/\n+/).map((line) => line.trim()).filter(Boolean);
const halves = (value = '') => value.split('|').map((part) => part.trim());

function numbered(page: LandingPage, prefix: string) {
  return page.sections.filter((section) => section.id.startsWith(prefix) && section.id !== `${prefix}intro` && section.heading);
}

export function ServiceDetailPageView({ page, portfolioProjects = [] }: ServiceDetailPageViewProps) {
  const whatsApp = useWhatsApp();
  const section = (id: string) => page.sections.find((item) => item.id === id);
  const plans = numbered(page, 'plan-');
  const suggested = plans.find((plan) => plan.layout === 'split') ?? plans[0];
  const [choice, setChoice] = useState<Choice | null>(null);

  if (!isServiceDetailPageId(page.id)) return null;

  const config = servicePages[page.id];
  const hero = section('hero');
  const cta = section('cta');
  const why = numbered(page, 'why-');
  const steps = numbered(page, 'lifecycle-');
  const answers = config.answers.filter((answer) => plans.some((plan) => plan.id === answer.plan));
  const activePlan = choice?.plan ?? suggested?.id;

  // In the CMS "/contact" is the default link; here that means a WhatsApp chat with the first message written.
  const linkOr = (href: string | undefined, message: string) => (href && href !== '/contact' ? href : whatsApp(message));
  const mainHref = linkOr(cta?.ctaHref, config.message);
  const mainLabel = cta?.ctaLabel || 'Get a quote';

  const [title, accent] = halves(hero?.heading || page.title);
  const price = `From ${million(servicePricesMillion[page.id])}`;
  const picture = hero?.mediaImage
    ? { src: hero.mediaImage, alt: hero.mediaAlt, position: config.heroImage?.src === hero.mediaImage ? config.heroImage.position : 'top' }
    : config.heroImage;
  // The hero's cut-outs take the colour of the section below it.
  const heroStyle = (plans.length > 0 ? undefined : { '--next': 'var(--b-paper)' }) as CSSProperties | undefined;
  const mainButton = (
    <Action href={mainHref} track={`Service hero: ${page.title}`}>
      {mainLabel}
    </Action>
  );

  const heroHeadline = (
    <>
      {accent ? <div className="b-serif">{accent}</div> : null}
      <p className={config.tool ? 'b-lead' : undefined}>{hero?.body || page.seo.metaDescription}</p>
      <strong className="b-price">{price}</strong>
    </>
  );

  const related = config.related.map((item) => {
    const slug = item.href.startsWith('/portfolio/') ? item.href.slice('/portfolio/'.length) : null;
    const known = !slug || portfolioProjects.some((project) => project.seo.slug === slug);
    return known ? item : { ...item, href: '/portfolio' };
  });
  const serviceHref = page.seo.slug ? `/${page.seo.slug}` : '';
  const projects = portfolioProjects
    .filter((project) => project.relatedServicePageIds?.some((id) => id === page.id) || project.projectUrl === serviceHref)
    // Vanaila's own products are not client work, and nothing is shown twice.
    .filter((project) => !isOwnProject(project) || ownProjectPage(project)?.startsWith('/templates'))
    .filter((project) => !config.related.some((item) => item.href.endsWith(`/${project.seo.slug}`)))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
    .slice(0, 4);

  const [ctaFirst, ctaSecond] = halves(cta?.heading || 'Tell us what you need.');

  return (
    <main className="pg-service">
      {config.tool ? (
        <section className="b-hero b-hero--plain sv-hero" data-tone={config.tone} style={heroStyle}>
          <div className="b-hero__top b-two b-two--mid">
            <div className="b-col">
              <h1 className="b-h1 b-h1--mid">{title}</h1>
              {heroHeadline}
              <div className="b-btns">
                {mainButton}
                {plans.length > 0 ? (
                  <a className="b-btn b-btn--line" href="#plans">
                    See the plans
                  </a>
                ) : null}
              </div>
            </div>
            {config.tool === 'app-check' ? <AppCheck plans={plans} onChoose={setChoice} /> : <EmailName />}
          </div>
          <Corners />
        </section>
      ) : (
        <section className="b-hero" data-tone={config.tone} style={heroStyle}>
          <div className="b-hero__top">
            <h1 className="b-h1">{title}</h1>
          </div>
          <div className="b-stage">
            <div className="b-say">
              {heroHeadline}
              {mainButton}
            </div>
            {picture ? (
              <img className="b-screen" src={picture.src} alt={picture.alt} style={{ objectPosition: picture.position }} fetchPriority="high" />
            ) : null}
          </div>
          <HeroCut />
        </section>
      )}

      {plans.length > 0 ? (
        <section className="b-sec b-stack" data-tone="lilac" id="plans">
          <div className="b-head">
            <h2 className="b-h2--big">{config.plansHeading}</h2>
            <p className="b-lead">{config.plansIntro}</p>
            {answers.length > 1 ? (
              <div role="group" aria-label={config.plansHeading} className="b-pills">
                {answers.map((answer) => (
                  <button
                    key={answer.plan}
                    type="button"
                    className="b-pill"
                    aria-pressed={answer.plan === activePlan}
                    onClick={() => setChoice(answer)}
                  >
                    {answer.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="b-cards sv-plans" data-count={plans.length}>
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} config={config} active={plan.id === activePlan} answer={choice?.plan === plan.id ? choice.label : ''} />
            ))}
          </div>
        </section>
      ) : null}

      {why.length > 0 ? (
        <section className="b-sec b-stack" data-tone={config.whyTone}>
          <h2 className="b-h2--big sv-why__title">{plainHeading(section('why-intro')?.heading || 'What you get.')}</h2>
          <div className="sv-why">
            {why.map((item) => (
              <div key={item.id}>
                <h3 className="b-h3">{plainHeading(item.heading)}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="b-sec b-stack" data-tone="paper">
        <h2 className="b-h2">{config.relatedHeading}</h2>
        <div className="b-cards sv-rels">
          {config.quote ? (
            <figure className="b-quote" data-tone="pink">
              <blockquote>“Excellent service, and fast. Everything I wanted on my business website was delivered well.”</blockquote>
              <figcaption>
                <strong>Hawin</strong>
                <span>CEO, Maza Adventure</span>
              </figcaption>
            </figure>
          ) : null}
          {related.map((item) => (
            <Link key={item.title} className="b-col sv-rel" href={item.href} data-cursor="view">
              <img className="b-pic" src={item.image} alt={item.alt} style={{ objectPosition: item.position }} loading="lazy" decoding="async" />
              <h3 className="b-h4">{item.title}</h3>
              <p>{item.text}</p>
              <strong className={item.priced ? 'b-price' : 'b-link'}>{item.note}</strong>
            </Link>
          ))}
        </div>
        {config.relatedAll ? (
          <div>
            <Action href={config.relatedAll.href} track={`Service related: ${page.title}`} className="b-link">
              {config.relatedAll.label}
            </Action>
          </div>
        ) : null}
        {projects.length > 0 ? (
          <div className="sv-work">
            <h3 className="b-h4">More work like this</h3>
            <div className="b-rows">
              {projects.map((project) => (
                <Link key={project.id} className="b-row" href={`/portfolio/${project.seo.slug}`}>
                  <span>{project.title}</span>
                  <span>{project.industry || project.serviceType}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {config.spotlight ? <TemplateSpotlight place={`Service ${config.noun}`} first={config.spotlight} /> : null}

      {steps.length > 0 ? (
        <section className="b-sec b-stack" data-tone={config.stepsTone}>
          <h2 className="b-h2">{plainHeading(section('lifecycle-intro')?.heading || 'How it goes.')}</h2>
          <ol className="b-steps">
            {steps.map((item) => (
              <li key={item.id}>
                <h3 className="b-h4">{plainHeading(item.heading)}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <h2 className="b-h2">{config.faqHeading}</h2>
          <div className="b-faq">
            {config.faq.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing
        tone={config.tone}
        title={
          <>
            {ctaFirst}
            {ctaSecond ? ` ${ctaSecond}` : null}
          </>
        }
      >
        <div className="b-btns">
          <Action href={mainHref} track={`Service closing: ${page.title}`} className="b-btn b-btn--lg">
            {mainLabel}
          </Action>
          {cta?.mediaAlt && cta.mediaImage ? (
            <Action href={linkOr(cta.mediaImage, `Hi Vanaila, I have a question about: ${config.noun}.`)} track={`Service closing, second: ${page.title}`} className="b-btn b-btn--lg b-btn--line">
              {cta.mediaAlt}
            </Action>
          ) : null}
        </div>
        <span className="sv-close">{cta?.body || 'A founder replies within 24 business hours.'}</span>
      </Closing>
    </main>
  );
}

/**
 * How a plan uses the CMS fields: heading = name, ctaLabel = who it is for, mediaAlt = price, body = one feature per line,
 * theme.accent = button text (unless it is a colour), layout "split" = the plan lit up first.
 */
function PlanCard({ plan, config, active, answer }: { plan: PageSection; config: ServicePageConfig; active: boolean; answer: string }) {
  const whatsApp = useWhatsApp();
  const price = plan.mediaAlt || 'Custom quote';
  const message = `Hi Vanaila, I am interested in the ${plan.heading} plan (${config.noun}).${answer ? ` What I need: ${answer}.` : ''}`;
  const label = plan.theme.accent && !plan.theme.accent.startsWith('#') ? plan.theme.accent : 'Ask about this plan';
  return (
    <article className="b-card sv-plan" data-tone={active ? config.tone : 'white'}>
      <h3 className="b-h3">{plainHeading(plan.heading)}</h3>
      {plan.ctaLabel ? <p>{plan.ctaLabel}</p> : null}
      <span className="sv-cost">
        <small>{/\d/.test(price) ? 'From' : 'Priced for you'}</small>
        {price}
      </span>
      <ul className="b-ticks">
        {lines(plan.body).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <Action
        href={plan.ctaHref && plan.ctaHref !== '/contact' ? plan.ctaHref : whatsApp(message)}
        track={`Service plan: ${plan.heading}`}
        className={active ? 'b-btn' : 'b-btn b-btn--line'}
        aria-label={`${label}: ${plan.heading}`}
      >
        {label}
      </Action>
    </article>
  );
}

const appNeeds = [
  { id: 'offline', label: 'Works without signal' },
  { id: 'push', label: 'Sends notifications' },
  { id: 'daily', label: 'Opened every day' },
  { id: 'search', label: 'Found through Google' },
  { id: 'info', label: 'Shows our services' }
];

function AppCheck({ plans, onChoose }: { plans: PageSection[]; onChoose: (choice: Choice | null) => void }) {
  const whatsApp = useWhatsApp();
  const [picked, setPicked] = useState<string[]>([]);
  const native = picked.includes('offline') || picked.includes('push');
  const daily = picked.includes('daily');
  const web = picked.includes('search') || picked.includes('info');
  // Offline use and notifications are part of plan-2; a simple app is plan-1.
  const plan = plans.find((item) => item.id === (native ? 'plan-2' : 'plan-1'));
  const planPrice = plan && /\d/.test(plan.mediaAlt) ? ` from ${plan.mediaAlt}` : '';
  const website = `from ${million(servicePricesMillion['service-website-development'])}`;

  let verdict: ReactNode = 'Pick at least one and we’ll tell you what fits.';
  if (native) {
    verdict = (
      <>
        <strong>Sounds like an app.</strong> {plan ? `Look at the ${plan.heading} plan,${planPrice}.` : ''}
        {web ? ' Add a website if people should find you through Google.' : ''}
      </>
    );
  } else if (daily && web) {
    verdict = (
      <>
        <strong>Both could work.</strong> A website is the smaller first step, {website}.
      </>
    );
  } else if (daily) {
    verdict = (
      <>
        <strong>An app could fit.</strong> {plan ? `Start with the ${plan.heading} plan,${planPrice}.` : ''}
      </>
    );
  } else if (web) {
    verdict = (
      <>
        <strong>A website may do the job,</strong> {website}.{' '}
        <Link href="/website-development" className="sv-inline">
          See website plans
        </Link>
      </>
    );
  }

  const toggle = (id: string) => {
    const next = picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id];
    setPicked(next);
    const target = next.includes('offline') || next.includes('push') ? 'plan-2' : next.includes('daily') ? 'plan-1' : null;
    onChoose(target && plans.some((item) => item.id === target) ? { plan: target, label: labels(next) } : null);
  };
  const labels = (ids: string[]) => appNeeds.filter((need) => ids.includes(need.id)).map((need) => need.label.toLowerCase()).join(', ');
  const message = picked.length ? `Hi Vanaila, do I need an app or a website? What I need: ${labels(picked)}.` : 'Hi Vanaila, do I need an app or a website?';

  return (
    <div className="b-card sv-ask" data-tone="white">
      <h2 className="b-h3">App or website?</h2>
      <p id="app-check-hint">Pick what you need. We’ll tell you honestly.</p>
      <div role="group" aria-labelledby="app-check-hint" className="b-pills">
        {appNeeds.map((need) => (
          <button key={need.id} type="button" className="b-pill" aria-pressed={picked.includes(need.id)} onClick={() => toggle(need.id)}>
            {need.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="b-well">
        {verdict}
      </div>
      <Action href={whatsApp(message)} track="App or website">
        Send this on WhatsApp
      </Action>
    </div>
  );
}

function EmailName() {
  const whatsApp = useWhatsApp();
  const [name, setName] = useState('');
  const domain =
    name
      .toLowerCase()
      .replace(/^\s*(pt|cv)\.?\s+/, '')
      .normalize('NFD')
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 30) || 'tokosinar';
  const business = name.trim();
  return (
    <div className="b-card sv-ask" data-tone="white">
      <label className="b-field">
        <span className="b-h3">Try your business name</span>
        <input
          className="b-input"
          type="text"
          value={name}
          maxLength={60}
          placeholder="Toko Sinar"
          autoComplete="organization"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <div aria-live="polite" className="b-well sv-names">
        <s>{domain}@gmail.com</s>
        <span>hello@{domain}.com</span>
        <span>sales@{domain}.com</span>
      </div>
      <p className="b-note">Examples only. Your address depends on the domain you own or register.</p>
      <Action href={whatsApp(`Hi Vanaila, I want business email${business ? ` for ${business}` : ' on my own domain'}.`)} track="Email name">
        Ask for this address
      </Action>
    </div>
  );
}
