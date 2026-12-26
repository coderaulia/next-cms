import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { englishPagePrice, servicePricesMillion } from '@/config/offers';
import type { PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { AnswerPicker, WhatsAppAction, type AnswerOption } from './AskOnWhatsApp';
import {
  hasRealCover,
  isConceptProject,
  isOwnProject,
  ListPages,
  ListSearch,
  matchesFilter,
  NothingFound,
  ownProjectInfo,
  ProjectGrid,
  projectTags,
  readFilter,
  TopicFilter,
  type ListFilter
} from './listing';
import { WorkHero } from './WorkHero';
import './work.css';

type PortfolioPageViewProps = {
  projects: PortfolioProject[];
  query: string;
  activeTag: string;
  page: number;
  pageSize?: number;
};

const quoteMessage = 'Hi Vanaila, I saw your work and I want a quote.';
const fixedQuote = 'You get a fixed quote before we start, and the code is yours.';

const needs = (price: (amount: number) => string): AnswerOption[] => [
  {
    label: 'Business website',
    note: `Business websites start at ${price(servicePricesMillion['service-website-development'])} for a landing page. ${fixedQuote}`,
    message: 'Hi Vanaila, I saw your work. I want a quote for a business website.'
  },
  {
    label: 'Online shop',
    note: `Online shops start at ${price(servicePricesMillion['service-secure-online-shops'])} for a small business. Extra features are quoted before we start.`,
    message: 'Hi Vanaila, I saw your work. I want a quote for an online shop.'
  },
  {
    label: 'Business tool',
    note: `Custom business tools start at ${price(servicePricesMillion['service-custom-business-tools'])}. ${fixedQuote}`,
    message: 'Hi Vanaila, I saw your work. I want a quote for a custom business tool.'
  },
  {
    label: 'AI help',
    note: `AI for business starts at ${price(servicePricesMillion['service-ai-for-business'])}. You get a fixed quote before we start.`,
    message: 'Hi Vanaila, I saw your work. I want a quote for AI for business.'
  },
  {
    label: 'Videos',
    note: `Marketing videos start at ${price(servicePricesMillion['service-marketing-videos'])}, up to 30 seconds. You approve the script first.`,
    message: 'Hi Vanaila, I saw your work. I want marketing videos.'
  },
  {
    label: 'Mobile app',
    note: `Mobile apps start at ${price(servicePricesMillion['service-mobile-business-app'])}. ${fixedQuote}`,
    message: 'Hi Vanaila, I saw your work. I want a quote for a mobile app.'
  },
  {
    label: 'Not sure yet',
    note: "Tell us the problem in a sentence or two. We'll suggest what to build, and quote it before we start.",
    message: "Hi Vanaila, I saw your work. I'm not sure what I need yet. My problem is: "
  }
];

function ProjectsFound({ count, filter }: { count: number; filter: ListFilter }) {
  const topic = filter.tag !== 'all' ? ` in ${filter.tagLabel}` : '';
  const search = filter.query.trim() ? ` for “${filter.query.trim()}”` : '';
  return (
    <p className="b-note" aria-live="polite">
      {count} {count === 1 ? 'project' : 'projects'}
      {topic}
      {search}
    </p>
  );
}

export function PortfolioPageView({ projects, query, activeTag, page, pageSize = 12 }: PortfolioPageViewProps) {
  const locale = useLocale();
  const filter = readFilter('/portfolio', query, activeTag, projects.map(projectTags));
  const filtered = filter.tag !== 'all' || query.trim().length > 0;

  const sorted = [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.updatedAt < b.updatedAt ? 1 : -1;
  });
  const work = sorted.filter((project) => !isOwnProject(project));
  const own = sorted.filter(isOwnProject);
  const pictured = work.filter((project) => hasRealCover(project.coverImage));
  // The first project leads, then the ones visitors can open and click through.
  const heroProjects = pictured
    .filter((project, index) => index === 0 || isConceptProject(project))
    .slice(0, 7)
    .map((project) => ({ slug: project.seo.slug, title: project.title, summary: project.summary, image: project.coverImage, imagePosition: isConceptProject(project) ? 'left top' : undefined }));

  // A search or topic looks through everything, our own products included.
  const matches = filtered
    ? sorted.filter((project) =>
        matchesFilter(
          project.tags,
          [project.title, project.summary, project.clientName, project.serviceType, project.industry, ...project.tags].join(' '),
          filter
        )
      )
    : work;
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const visible = matches.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const heroTop = (
    <div className="b-hero__top wk-top">
      <h1 className="b-h1">See our work before you hire us.</h1>
      <div className="b-col">
        <p className="b-lead">
          Websites, online shops and business tools we created. Find one close to yours, then ask what it would cost.
        </p>
        <WhatsAppAction message={quoteMessage} track="Client work hero">
          Ask for a quote
        </WhatsAppAction>
      </div>
    </div>
  );

  return (
    <main className="pg-work">
      {heroProjects.length > 0 ? (
        <WorkHero projects={heroProjects}>{heroTop}</WorkHero>
      ) : (
        <section className="b-hero b-hero--plain" data-tone="violet" style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
          {heroTop}
          <Corners />
        </section>
      )}

        <section className="b-sec b-stack wk-list" data-tone="paper" id="projects">
          <div className="wk-tools">
            <div className="wk-tools__top">
              <h2 className="b-h2">{filtered ? 'What we found.' : 'Websites and apps we created.'}</h2>
              <ListSearch filter={filter} label="Search projects" placeholder="Try “education”" anchor="#projects" />
            </div>
            <TopicFilter filter={filter} tagLists={work.map(projectTags)} allLabel="All our work" />
            <ProjectsFound count={matches.length} filter={filter} />
          </div>
          {visible.length > 0 ? (
            <ProjectGrid projects={visible} columns={3} />
          ) : (
            <NothingFound
              title={filtered ? 'Nothing like that here yet.' : 'Nothing here yet.'}
              text="Tell us what you had in mind. We'll say if we can build it and what it starts at."
              cta="Ask us on WhatsApp"
              message={
                filtered
                  ? `Hi Vanaila, I was looking for a project like: ${query.trim() || filter.tagLabel}. Can you build it?`
                  : quoteMessage
              }
              track="Client work empty search"
              allHref="/portfolio"
              filtered={filtered}
            />
          )}
          <ListPages filter={filter} page={currentPage} total={totalPages} anchor="#projects" />
        </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two wk-even">
          <figure className="b-quote" data-tone="pink">
            <blockquote>“Excellent service, and fast. Everything I wanted on my business website was delivered well.”</blockquote>
            <figcaption>
              <strong>Hawin</strong>
              <span>CEO, Maza Adventure</span>
            </figcaption>
          </figure>
          <AnswerPicker question="What do you need built?" heading="h2" options={needs(englishPagePrice(locale))} cta="Ask for a quote" track="Client work picker" />
        </div>
      </section>

      <TemplateSpotlight place="Client work" first="putar" />

      {own.length > 0 ? (
        <section className="b-sec b-sec--edge b-stack" data-tone="paper" id="own">
          <div className="b-head">
            <h2 className="b-h2">Built by us, for you to use.</h2>
            <p className="b-lead wk-lead">Our own products and templates. Open one and try it today.</p>
          </div>
          <div className="b-cols wk-own" style={{ '--cols': Math.min(own.length, 3) } as CSSProperties}>
            {own.map((project) => {
              const info = ownProjectInfo(project, locale);
              return (
                <article key={project.id} data-tone={info.tone}>
                  <h3 className="b-h3">
                    <Link href={`/portfolio/${project.seo.slug}`}>{project.title}</Link>
                  </h3>
                  <p className="wk-meta">{info.meta}</p>
                  {hasRealCover(project.coverImage) ? <img src={project.coverImage} alt="" loading="lazy" decoding="async" /> : null}
                  <p className="wk-sum">{project.summary}</p>
                  <Action href={info.href} track={`Client work own product: ${project.title}`} className="b-btn b-btn--sm">
                    {info.cta}
                  </Action>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <Closing tone="mango" title="Your project could be next.">
        <WhatsAppAction message={quoteMessage} track="Client work closing" className="b-btn b-btn--lg">
          Ask for a quote
        </WhatsAppAction>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
