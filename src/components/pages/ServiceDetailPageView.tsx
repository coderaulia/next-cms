'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';

import { Action, Closing, Corners, HeroCut, useWhatsApp } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { servicePricesMillion } from '@/config/offers';
import type { ServiceHelper, ServicePageConfig } from '@/config/service-pages';
import type { ServiceDetailPageId } from '@/config/site-profile';
import { websiteDesigns } from '@/config/spotlight';
import { templateAsset } from '@/config/template-asset';
import { demoVideos } from '@/config/videos';
import { serviceDetailCopy } from '@/content/serviceDetail';
import type { LandingPage, PageSection, PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import { AppGallery, HeroPhones } from './AppMockups';
import { EmailDomain, WebsiteDomain } from './DomainCheck';
import { ConceptSites } from './ConceptSites';
import { HeroTemplate } from './HeroTemplate';
import { isConceptProject, isOwnProject, ownProjectPage } from './listing';
import { plainHeading } from './sectionContent';
import { OwnVideos, VideoCards } from './VideoSamples';
import './service-detail.css';

type ServiceDetailPageViewProps = {
  pageId: ServiceDetailPageId;
  /** The CMS page and the rest of the content, both in the visitor's language: see localizeServicePage. */
  page: LandingPage;
  config: ServicePageConfig;
  /** Names in analytics, by section id: the same in every language. */
  trackNames: Record<string, string>;
  portfolioProjects?: PortfolioProject[];
  /** The free guide about this service. Its text stays on the server. */
  guide?: { slug: string; title: string };
};

type Choice = { label: string; plan: string };

const lines = (value: string) => value.split(/\n+/).map((line) => line.trim()).filter(Boolean);
const halves = (value = '') => value.split('|').map((part) => part.trim());

function numbered(page: LandingPage, prefix: string) {
  return page.sections.filter((section) => section.id.startsWith(prefix) && section.id !== `${prefix}intro` && section.heading);
}

export function ServiceDetailPageView({ pageId, page, config, trackNames, portfolioProjects = [], guide }: ServiceDetailPageViewProps) {
  const whatsApp = useWhatsApp();
  const t = useCopy(serviceDetailCopy);
  const section = (id: string) => page.sections.find((item) => item.id === id);
  const plans = numbered(page, 'plan-');
  const suggested = plans.find((plan) => plan.layout === 'split') ?? plans[0];
  const [choice, setChoice] = useState<Choice | null>(null);

  const hero = section('hero');
  const cta = section('cta');
  const why = numbered(page, 'why-');
  const steps = numbered(page, 'lifecycle-');
  const answers = config.answers.filter((answer) => plans.some((plan) => plan.id === answer.plan));
  const activePlan = choice?.plan ?? suggested?.id;

  // In the CMS "/contact" is the default link; here that means a WhatsApp chat with the first message written.
  const linkOr = (href: string | undefined, message: string) => (href && href !== '/contact' ? href : whatsApp(message));
  const mainHref = linkOr(cta?.ctaHref, config.message);
  const mainLabel = cta?.ctaLabel || t.quote;

  const [title, accent] = halves(hero?.heading || page.title);
  const price = t.fromPrice(t.million(servicePricesMillion[pageId], pageId));
  // A database may still hold the picture we showed here before.
  const picture = hero?.mediaImage && !config.heroImage?.replaces?.includes(hero.mediaImage)
    ? { src: hero.mediaImage, alt: hero.mediaAlt, position: config.heroImage?.src === hero.mediaImage ? config.heroImage.position : 'top' }
    : config.heroImage;
  // An editor can still put another picture in the hero.
  const template = websiteDesigns.find((design) => design.image === picture?.src);
  // The hero's cut-outs take the colour of the section below it.
  const heroNext = config.tool === 'videos' ? 'white' : config.tool === 'app-check' ? 'paper' : plans.length > 0 ? null : 'paper';
  const heroStyle = (heroNext ? { '--next': heroNext === 'white' ? '#fff' : 'var(--b-paper)' } : undefined) as CSSProperties | undefined;
  const mainButton = (
    <Action href={mainHref} track={`Service hero: ${trackNames.page}`}>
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
    .filter((project) => project.relatedServicePageIds?.some((id) => id === pageId) || project.projectUrl === serviceHref)
    // Vanaila's own products are not client work, and nothing is shown twice.
    .filter((project) => !isOwnProject(project) || ownProjectPage(project)?.startsWith('/templates'))
    .filter((project) => !isConceptProject(project))
    .filter((project) => !config.related.some((item) => item.href.endsWith(`/${project.seo.slug}`)))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
    .slice(0, 4);

  const [ctaFirst, ctaSecond] = halves(cta?.heading || t.closingFallback);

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
                    {t.seePlans}
                  </a>
                ) : null}
              </div>
            </div>
            {config.tool === 'app-check' ? <HeroPhones /> : null}
            {config.tool === 'ai-tasks' ? <AiTasks /> : null}
            {config.tool === 'email-name' ? <EmailDomain /> : null}
            {config.tool === 'videos' ? <VideoCards slugs={demoVideos} /> : null}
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
              {template ? (
                <Link className="b-link" href={`/templates/${template.slug}`}>
                  {t.openDesign(template.name)}
                </Link>
              ) : null}
            </div>
            {template ? (
              <HeroTemplate design={template} alt={picture?.alt ?? template.name} />
            ) : picture ? (
              <img className="b-screen" src={picture.src} alt={picture.alt} style={{ objectPosition: picture.position }} fetchPriority="high" />
            ) : null}
          </div>
          <HeroCut />
        </section>
      )}

      {config.tool === 'videos' ? <OwnVideos /> : null}
      {config.tool === 'app-check' ? (
        <>
          <AppGallery />
          <AppCheck plans={plans} onChoose={setChoice} />
        </>
      ) : null}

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
              <PlanCard
                key={plan.id}
                plan={plan}
                config={config}
                active={plan.id === activePlan}
                answer={choice?.plan === plan.id ? choice.label : ''}
                trackName={trackNames[plan.id]}
              />
            ))}
          </div>
          {pageId === 'service-website-development' ? (
            <p className="cs-host">
              {t.concepts.hosting}
              <a className="b-link" href="#concepts">
                {t.concepts.hostingLink}
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      {why.length > 0 ? (
        <section className="b-sec b-stack" data-tone={config.whyTone}>
          <h2 className="b-h2--big sv-why__title">{plainHeading(section('why-intro')?.heading || t.whyFallback)}</h2>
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

      {config.helper ? <Helper helper={config.helper} /> : null}

      <section className="b-sec b-stack" data-tone="paper">
        <h2 className="b-h2">{config.relatedHeading}</h2>
        <div className="b-cards sv-rels">
          {config.quote ? (
            <figure className="b-quote" data-tone="pink">
              <blockquote>“{t.customerQuote}”</blockquote>
              <figcaption>
                <strong>Hawin</strong>
                <span>CEO, Maza Adventure</span>
              </figcaption>
            </figure>
          ) : null}
          {related.map((item) => (
            <Link key={item.title} className="b-col sv-rel" href={item.href} data-cursor="view">
              <img className="b-pic" src={templateAsset(item.image)} alt={item.alt} style={{ objectPosition: item.position }} loading="lazy" decoding="async" />
              <h3 className="b-h4">{item.title}</h3>
              <p>{item.text}</p>
              <strong className={item.priced ? 'b-price' : 'b-link'}>{item.note}</strong>
            </Link>
          ))}
        </div>
        {config.relatedAll ? (
          <div>
            <Action href={config.relatedAll.href} track={`Service related: ${trackNames.page}`} className="b-link">
              {config.relatedAll.label}
            </Action>
          </div>
        ) : null}
        {guide ? (
          <div className="sv-work">
            <h3 className="b-h4">{t.guide.intro}</h3>
            <div className="b-rows">
              <Link className="b-row" href={`/guides/${guide.slug}`}>
                <span>{guide.title}</span>
                <span>{t.guide.read}</span>
              </Link>
            </div>
          </div>
        ) : null}
        {projects.length > 0 ? (
          <div className="sv-work">
            <h3 className="b-h4">{t.moreWork}</h3>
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

      {config.spotlight ? <TemplateSpotlight place={`Service ${trackNames.noun}`} first={config.spotlight} designs={websiteDesigns} /> : null}

      {pageId === 'service-website-development' ? <WebsiteDomain /> : null}

      <ConceptSites pageId={pageId} projects={portfolioProjects} />

      {steps.length > 0 ? (
        <section className="b-sec b-stack" data-tone={config.stepsTone}>
          <h2 className="b-h2">{plainHeading(section('lifecycle-intro')?.heading || t.stepsFallback)}</h2>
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
          <Action href={mainHref} track={`Service closing: ${trackNames.page}`} className="b-btn b-btn--lg">
            {mainLabel}
          </Action>
          {cta?.mediaAlt && cta.mediaImage ? (
            <Action href={linkOr(cta.mediaImage, t.question(config.noun))} track={`Service closing, second: ${trackNames.page}`} className="b-btn b-btn--lg b-btn--line">
              {cta.mediaAlt}
            </Action>
          ) : null}
        </div>
        <span className="sv-close">{cta?.body || t.reply}</span>
      </Closing>
    </main>
  );
}

/**
 * How a plan uses the CMS fields: heading = name, ctaLabel = who it is for, mediaAlt = price, body = one feature per line,
 * theme.accent = button text (unless it is a colour), layout "split" = the plan lit up first.
 */
type PlanCardProps = {
  plan: PageSection;
  config: ServicePageConfig;
  active: boolean;
  answer: string;
  trackName: string;
};

function PlanCard({ plan, config, active, answer, trackName }: PlanCardProps) {
  const whatsApp = useWhatsApp();
  const t = useCopy(serviceDetailCopy);
  const price = plan.mediaAlt || t.plan.custom;
  // "$320 a month": the period goes under the amount.
  const [, amount, period] = /^(.*?)(?:\s+(a month|per bulan))?$/.exec(price) ?? [price, price];
  const message = t.plan.message(plan.heading, config.noun, answer);
  const label = plan.theme.accent && !plan.theme.accent.startsWith('#') ? plan.theme.accent : t.plan.ask;
  return (
    <article className="b-card sv-plan" data-tone={active ? config.tone : 'white'}>
      <h3 className="b-h3">{plainHeading(plan.heading)}</h3>
      {plan.ctaLabel ? <p>{plan.ctaLabel}</p> : null}
      <span className="sv-cost">
        <small>{/\d/.test(price) ? t.from : t.plan.priced}</small>
        {amount}
        {period ? <small>{period}</small> : null}
      </span>
      <ul className="b-ticks">
        {lines(plan.body).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <Action
        href={plan.ctaHref && plan.ctaHref !== '/contact' ? plan.ctaHref : whatsApp(message)}
        track={`Service plan: ${trackName}`}
        className={active ? 'b-btn' : 'b-btn b-btn--line'}
        aria-label={`${label}: ${plan.heading}`}
      >
        {label}
      </Action>
    </article>
  );
}

const appNeeds = ['offline', 'push', 'daily', 'search', 'info'] as const;
type AppNeed = (typeof appNeeds)[number];

function AppCheck({ plans, onChoose }: { plans: PageSection[]; onChoose: (choice: Choice | null) => void }) {
  const whatsApp = useWhatsApp();
  const copy = useCopy(serviceDetailCopy);
  const t = copy.app;
  const [picked, setPicked] = useState<AppNeed[]>([]);
  const native = picked.includes('offline') || picked.includes('push');
  const daily = picked.includes('daily');
  const web = picked.includes('search') || picked.includes('info');
  // Offline use and notifications are part of plan-2; a simple app is plan-1.
  const plan = plans.find((item) => item.id === (native ? 'plan-2' : 'plan-1'));
  const planPrice = plan && /\d/.test(plan.mediaAlt) ? plan.mediaAlt : '';
  const website = copy.million(servicePricesMillion['service-website-development']);

  let verdict: ReactNode = t.empty;
  if (native) {
    verdict = (
      <>
        <strong>{t.isApp}</strong> {plan ? t.seePlan(plan.heading, planPrice) : ''}
        {web ? ` ${t.addWebsite}` : ''}
      </>
    );
  } else if (daily && web) {
    verdict = (
      <>
        <strong>{t.both}</strong> {t.websiteFirst(website)}
      </>
    );
  } else if (daily) {
    verdict = (
      <>
        <strong>{t.maybeApp}</strong> {plan ? t.startWith(plan.heading, planPrice) : ''}
      </>
    );
  } else if (web) {
    verdict = (
      <>
        <strong>{t.isWebsite}</strong> {t.websitePrice(website)}{' '}
        <Link href="/website-development" className="sv-inline">
          {t.seeWebsites}
        </Link>
      </>
    );
  }

  const labels = (needs: AppNeed[]) =>
    appNeeds
      .filter((need) => needs.includes(need))
      .map((need) => t.needs[need].charAt(0).toLowerCase() + t.needs[need].slice(1))
      .join(', ');
  const toggle = (need: AppNeed) => {
    const next = picked.includes(need) ? picked.filter((item) => item !== need) : [...picked, need];
    setPicked(next);
    const target = next.includes('offline') || next.includes('push') ? 'plan-2' : next.includes('daily') ? 'plan-1' : null;
    onChoose(target && plans.some((item) => item.id === target) ? { plan: target, label: labels(next) } : null);
  };

  return (
    <section className="b-sec" data-tone="violet">
      <div className="b-two b-two--mid">
        <div className="b-col">
          <h2 className="b-h2--big">{t.heading}</h2>
          <p className="b-lead" id="app-check-hint">
            {t.hint}
          </p>
        </div>
        <div className="b-card sv-ask" data-tone="white">
          <div role="group" aria-labelledby="app-check-hint" className="b-pills">
            {appNeeds.map((need) => (
              <button key={need} type="button" className="b-pill" aria-pressed={picked.includes(need)} onClick={() => toggle(need)}>
                {t.needs[need]}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="b-well">
            {verdict}
          </div>
          <Action href={whatsApp(t.message(labels(picked)))} track="App or website">
            {t.send}
          </Action>
        </div>
      </div>
    </section>
  );
}

function Helper({ helper }: { helper: ServiceHelper }) {
  const whatsApp = useWhatsApp();
  const { chat, groups } = helper;
  const lists = groups.map((group, index) => (
    <div key={group.title ?? index}>
      {group.title ? <h3 className="b-h3">{group.title}</h3> : null}
      <dl className="sv-helper">
        {group.rows.map(([feature, help]) => (
          <div key={feature}>
            <dt>{feature}</dt>
            <dd>{help}</dd>
          </div>
        ))}
      </dl>
    </div>
  ));
  return (
    <section className="b-sec b-stack" data-tone="sky" id="ai">
      <div className="b-two">
        <div className="b-col">
          <h2 className="b-h2--big">{helper.heading}</h2>
          <p className="b-lead">{helper.lead}</p>
          <strong className="b-price">{helper.price}</strong>
          {chat ? (
            <Action href={whatsApp(chat.message)} track="Shop chatbot">
              {chat.cta}
            </Action>
          ) : null}
          <Link href="/ai-for-business" className="b-link">
            {helper.link}
          </Link>
        </div>
        {chat ? (
          <div className="b-card sv-chat" data-tone="white">
            <h3 className="b-h4">{chat.title}</h3>
            <ul className="b-plain">
              {chat.lines.map((line) => (
                <li key={line.text} data-from={line.from}>
                  {line.text}
                </li>
              ))}
            </ul>
            <p className="b-note">{chat.note}</p>
          </div>
        ) : (
          lists
        )}
      </div>
      {chat ? <div className="b-two">{lists}</div> : null}
    </section>
  );
}

function AiTasks() {
  const whatsApp = useWhatsApp();
  const t = useCopy(serviceDetailCopy).ai;
  const [active, setActive] = useState(0);
  const current = t.tasks[active];
  return (
    <div className="b-card sv-ask" data-tone="white">
      <h2 className="b-h3" id="ai-team">
        {t.heading}
      </h2>
      <div role="group" aria-labelledby="ai-team" className="b-pills">
        {t.tasks.map((item, index) => (
          <button key={item.team} type="button" className="b-pill" aria-pressed={index === active} onClick={() => setActive(index)}>
            {item.team}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="sv-ai">
        <h3>{t.input}</h3>
        <p className="sv-ai__raw">{current.raw}</p>
        <h3>{t.output}</h3>
        <ul key={active} className="b-well b-plain">
          {current.draft.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <p className="b-note">{t.note}</p>
      <Action href={whatsApp(t.message(current.task))} track={`AI task: ${serviceDetailCopy.en.ai.tasks[active].team}`}>
        {t.ask}
      </Action>
    </div>
  );
}
