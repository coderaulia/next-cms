'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState, type CSSProperties } from 'react';

import { Action, Closing, HeroCut, useWhatsApp, type Tone } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { priceInMillions, productLinks, servicePricesMillion } from '@/config/offers';
import { homeVideos, videoCover } from '@/config/videos';
import { templateAsset } from '@/config/template-asset';
import { withNewServices } from '@/config/site-profile';
import type {
  LandingPage,
  PortfolioProject,
  PrimaryCtaBlock,
  SolutionsGridBlock,
  WhySplitBlock
} from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { plainHeading } from '@/components/pages/sectionContent';
import { VideoCards } from '@/components/pages/VideoSamples';

import './home.css';

type VanailaRedesignHomeProps = {
  page: LandingPage;
  projects: PortfolioProject[];
};

type ProblemCopy = {
  label: string;
  product: string;
  fix: string;
  price: string;
  cta: string;
  before: string;
  after: string;
  ask: string;
  options: string[];
  message: string;
};

type ProblemLook = {
  tone: Tone;
  /** A picture address, or one of the two drawn scenes. */
  image: string | 'chat' | 'videos';
  imagePosition?: string;
  page: string;
  href?: string;
  /** Products also get a card in the products section, with this picture. */
  card?: string;
};

// Same order as home.problems in messages/*.json. Without an href, the button opens WhatsApp with the problem written out.
const problemLooks: ProblemLook[] = [
  { tone: 'pink', image: templateAsset('/templates-static/previews/selasar.jpg'), page: '/website-development', href: '/website-development' },
  { tone: 'violet', image: '/psikotest/psikotest-saas.png', page: '/psikotest', href: productLinks.psikotest, card: '/psikotest/dashboard.png' },
  { tone: 'coral', image: '/hris/hris-kpi-management.jpeg', page: '/hris', card: '/hris/hris-kpi-management.jpeg' },
  { tone: 'ink', image: 'chat', page: '/ai-for-business', href: '/ai-for-business' },
  { tone: 'mango', image: '/flowraze/dashboard.png', page: '/flowraze', card: '/flowraze/deals.png' },
  { tone: 'magenta', image: 'videos', page: '/marketing-videos', href: '/marketing-videos' },
  { tone: 'sky', image: '/lms/lms-live.jpg', imagePosition: 'top center', page: '/lms', href: productLinks.lms, card: '/lms/lms-live.jpg' },
  { tone: 'plum', image: '/portfolio/alat-tegap.jpg', page: '/service' }
];

const freeLooks: Array<{ tone: Tone; href: string }> = [
  { tone: 'pink', href: productLinks.studio },
  { tone: 'ink', href: productLinks.vanailachat },
  { tone: 'magenta', href: productLinks.muzikplayer }
];

const servicePrices: Record<string, number> = {
  '/website-development': servicePricesMillion['service-website-development'],
  '/secure-online-shops': servicePricesMillion['service-secure-online-shops'],
  '/custom-business-tools': servicePricesMillion['service-custom-business-tools'],
  '/ai-for-business': servicePricesMillion['service-ai-for-business'],
  '/marketing-videos': servicePricesMillion['service-marketing-videos'],
  '/mobile-business-app': servicePricesMillion['service-mobile-business-app'],
  '/official-business-email': servicePricesMillion['service-official-business-email']
};

const caseLooks = [
  { key: 'maza', slug: 'maza-adventure', image: '/portfolio/maza.jpg' },
  { key: 'wei', slug: 'hr-performance', image: '/portfolio/wei-hr-system.jpg' },
  { key: 'greenretech', slug: 'greenretech', image: '/portfolio/Greenretech.jpg' },
  { key: 'briliamind', slug: 'briliamind', image: '/lms/lms-live.jpg' },
  { key: 'tilu', slug: 'tilu-rupa', image: '/portfolio/tilu-rupa.jpg' },
  { key: 'sandangkala', slug: 'sandangkala', image: '/portfolio/sandangkala.jpg' },
  { key: 'dermaga', slug: 'dermaga-dingin', image: '/portfolio/dermaga-dingin.jpg' },
  { key: 'sawindra', slug: 'sawindra-lestari', image: '/portfolio/sawindra-lestari.jpg' },
  { key: 'embunara', slug: 'embunara', image: '/portfolio/embunara.jpg' },
  { key: 'alat', slug: 'alat-tegap', image: '/portfolio/alat-tegap.jpg' }
] as const;

function findBlock<T extends { type: string }>(page: LandingPage, type: T['type']): T | null {
  return (page.homeBlocks?.find((block) => block.enabled && block.type === type) as T | undefined) ?? null;
}

export function VanailaRedesignHome({ page, projects }: VanailaRedesignHomeProps) {
  const t = useTranslations('home');
  const locale = useLocale();
  const whatsApp = useWhatsApp();
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);

  const problems = (t.raw('problems') as ProblemCopy[]).map((copy, index) => ({
    ...copy,
    ...problemLooks[index],
    href: problemLooks[index].href ?? whatsApp(copy.message)
  }));
  const current = problems[active];
  const message = answer ? `${current.message} (${answer})` : current.message;
  const free = t.raw('free') as Array<{ name: string; line: string; cta: string }>;
  const serviceNames = t.raw('serviceNames') as Record<string, string>;
  const steps = t.raw('steps') as Array<{ title: string; text: string }>;
  const faq = t.raw('faq') as Array<{ q: string; a: string }>;

  // The CMS holds one language, so its texts lead on the English page and the translations lead elsewhere.
  const english = locale === 'en';
  const solutions = findBlock<SolutionsGridBlock>(page, 'solutions_grid');
  const why = findBlock<WhySplitBlock>(page, 'why_split');
  const cta = findBlock<PrimaryCtaBlock>(page, 'primary_cta');
  const services = solutions?.items.length
    ? withNewServices(solutions.items.map((item) => ({ href: item.ctaHref, label: item.title }))).map(({ href, label }) => ({
        href,
        name: (!english && serviceNames[href]) || label
      }))
    : Object.keys(servicePrices).map((href) => ({ href, name: serviceNames[href] }));
  const closingLines = plainHeading((english && cta?.heading) || t('closingTitle')).split(/(?<=[.!?])\s+/);

  const videos = homeVideos[locale === 'id' ? 'id' : 'en'];

  const caseBySlug = (slug: string) => projects.some((project) => project.seo.slug === slug);

  const caseCard = ({ key, slug, image }: (typeof caseLooks)[number]) => (
    <article className="home-case" key={slug}>
      <img className="b-pic" src={image} alt="" loading="lazy" decoding="async" />
      <div>
        <h3 className="b-h4">
          {caseBySlug(slug) ? <Link href={`/portfolio/${slug}`}>{t(`cases.${key}.title`)}</Link> : t(`cases.${key}.title`)}
        </h3>
        <p>{t(`cases.${key}.text`)}</p>
      </div>
    </article>
  );

  const heroPicture = () => {
    if (current.image === 'chat') {
      return (
        <div className="b-screen home-chat">
          <p className="home-chat__in">{t('chatIn')}</p>
          <div className="home-chat__draft">
            <strong>{t('chatDraftLabel')}</strong>
            <p>{t('chatDraft')}</p>
            <div aria-hidden="true">
              <span>{t('chatApprove')}</span>
              <span>{t('chatEdit')}</span>
            </div>
          </div>
          <small>{t('chatSample')}</small>
        </div>
      );
    }
    if (current.image === 'videos') {
      return (
        <div className="b-screen home-covers" aria-hidden="true">
          {videos.slice(0, 3).map((slug) => (
            <img key={slug} src={videoCover(slug)} alt="" width={540} height={960} />
          ))}
        </div>
      );
    }
    return (
      <img
        className="b-screen"
        src={current.image}
        alt={t('screenshot', { product: current.product })}
        style={{ objectPosition: current.imagePosition }}
        fetchPriority="high"
      />
    );
  };

  return (
    <main>
      <section className="b-hero" data-tone={current.tone}>
        <div className="b-hero__top b-hero__top--mid">
          <h1 className="b-h1">{t('title')}</h1>
          <div role="group" aria-label={t('choose')} className="b-pills home-pills">
            {problems.map((problem, index) => (
              <button
                key={problem.label}
                type="button"
                className="b-pill"
                aria-pressed={index === active}
                onClick={() => {
                  setActive(index);
                  setAnswer(null);
                }}
              >
                {problem.label}
              </button>
            ))}
          </div>
        </div>
        <div className="b-stage">
          <div className="b-say" aria-live="polite">
            <div className="b-serif">{t('fixes', { product: current.product })}</div>
            <p>{current.fix}</p>
            <strong className="b-price">{current.price}</strong>
            <Action href={current.href} track={`Home hero: ${current.product}`}>
              {current.cta}
            </Action>
          </div>
          {heroPicture()}
        </div>
        <HeroCut />
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{current.before}</h2>
            <p className="b-lead">{current.after}</p>
          </div>
          <div className="b-card home-ask" data-tone="white">
            <div className="home-ask__who">
              <img src="/brand/vanaila-mark.png" alt="" />
              <strong>{current.ask}</strong>
            </div>
            <div role="group" aria-label={t('answer')} className="b-pills">
              {current.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="b-pill"
                  aria-pressed={option === answer}
                  onClick={() => setAnswer(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="b-well">
              {answer ? `“${message}”` : t('pickFirst')}
            </div>
            <Action href={whatsApp(message)} track={`Home question: ${current.product}`}>
              {t('continue')}
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec b-sec--edge b-stack" id="products" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">{t('productsHeading')}</h2>
        </div>
        <div className="b-cols home-products" style={{ '--cols': 4 } as CSSProperties}>
          {problems.map((product) =>
            product.card ? (
              <article key={product.product} data-tone={product.tone}>
                <img src={product.card} alt={t('screenshot', { product: product.product })} loading="lazy" decoding="async" />
                <h3 className="b-h3">{product.product}</h3>
                <p>{product.fix}</p>
                <strong className="b-price">{product.price}</strong>
                <Action href={product.href} track={`Home product: ${product.product}`} className="b-btn b-btn--sm">
                  {product.cta}
                </Action>
                <Link className="b-link" href={product.page}>
                  {t('details', { product: product.product })}
                </Link>
              </article>
            ) : null
          )}
        </div>
      </section>

      <section className="b-sec b-stack" id="work" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2">{t('workHeading')}</h2>
        </div>
        <div className="home-work">
          <figure className="b-quote" data-tone="pink">
            <blockquote>“{t('quote')}”</blockquote>
            <figcaption>
              <strong>{t('quoteName')}</strong>
              <span>{t('quoteRole')}</span>
            </figcaption>
          </figure>
          {caseLooks.map(caseCard)}
        </div>
        <div>
          <Link className="b-link" href="/portfolio">
            {t('workAll')}
          </Link>
        </div>
      </section>

      <section className="b-sec" data-tone="plum" id="services">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">{plainHeading((english && solutions?.heading) || t('servicesHeading'))}</h2>
            <p className="b-lead">{(english && solutions?.subheading) || t('servicesBody')}</p>
            <Action href={whatsApp(t('servicesMessage'))} track="Home services">
              {t('servicesCta')}
            </Action>
          </div>
          <div className="b-rows">
            {services.map((service) => (
              <Link key={service.href} className="b-row" href={service.href || '/service'}>
                <span>{service.name}</span>
                {servicePrices[service.href] ? (
                  <span>{t('from', { price: (english ? priceInMillions.en : priceInMillions.id)(servicePrices[service.href], `service-${service.href.slice(1)}`) })}</span>
                ) : null}
              </Link>
            ))}
            <p className="b-note home-note">{t('servicesNote')}</p>
          </div>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="mango" id="videos">
        <div className="b-two home-videos">
          <h2 className="b-h2--big">{t('videosHeading')}</h2>
          <div className="b-col">
            <p className="b-lead">{t('videosBody')}</p>
            <Action href="/marketing-videos" track="Home videos">
              {t('videosCta')}
            </Action>
          </div>
        </div>
        <VideoCards slugs={videos} />
      </section>

      <TemplateSpotlight place="Home" first="selasar" tone="ink" />

      <section className="b-sec b-stack" data-tone="lilac" id="how">
        <div className="b-head">
          <h2 className="b-h2">{t('stepsHeading')}</h2>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as CSSProperties}>
          {steps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h4">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="b-two home-faq">
          <h3 className="b-h3">{t('faqHeading')}</h3>
          <div className="b-faq">
            {faq.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="b-sec b-sec--edge b-stack" id="free" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">{t('freeHeading')}</h2>
        </div>
        <div className="b-cols home-free">
          {free.map((tool, index) => (
            <article key={tool.name} data-tone={freeLooks[index].tone}>
              <h3 className="b-h3">{tool.name}</h3>
              <p>{tool.line}</p>
              <Action href={freeLooks[index].href} track={`Home free tool: ${tool.name}`} className="b-btn b-btn--sm">
                {tool.cta}
              </Action>
            </article>
          ))}
        </div>
      </section>

      {english && why && why.bullets.length > 0 ? (
        <section className="b-sec b-stack" data-tone="lilac">
          <div className="b-head">
            <h2 className="b-h2">{plainHeading(why.heading)}</h2>
            <p className="b-lead">{why.description}</p>
          </div>
          <div className="b-cards">
            {why.bullets.map((bullet) => (
              <article key={bullet.id} className="b-card" data-tone="white">
                <h3 className="b-h4">{bullet.title}</h3>
                <p>{bullet.text}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <Closing
        // The footer below is dark, so the dark tone would run into it.
        tone={current.tone === 'ink' ? 'violet' : current.tone}
        title={
          <>
            {closingLines.map((line) => (
              <span key={line} style={{ display: 'block' }}>
                {line}
              </span>
            ))}
          </>
        }
      >
        <Action href={whatsApp(message)} track="Home closing" className="b-btn b-btn--lg">
          {(english && cta?.ctaLabel) || t('closingCta')}
        </Action>
        <span>{(english && cta?.description) || t('closingNote')}</span>
      </Closing>
    </main>
  );
}
