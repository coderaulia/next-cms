import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { TemplateSpotlight } from '@/components/brand/TemplateSpotlight';
import { portfolioCopy } from '@/content/portfolio';
import { projectTopic } from '@/content/projectsId';
import type { PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import { AnswerPicker, WhatsAppAction } from './AskOnWhatsApp';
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
  TopicFilter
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

export function PortfolioPageView({ projects, query, activeTag, page, pageSize = 12 }: PortfolioPageViewProps) {
  const locale = useLocale();
  const { list: t, quote, quoteMessage, reply, clientQuotes } = useCopy(portfolioCopy);
  const praise = clientQuotes['maza-adventure'];
  const filter = readFilter('/portfolio', query, activeTag, projects.map(projectTags), locale);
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
          [project.title, project.summary, project.clientName, project.serviceType, project.industry, ...project.tags, ...project.tags.map((tag) => projectTopic(tag, locale))].join(' '),
          filter
        )
      )
    : work;
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const visible = matches.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const heroTop = (
    <div className="b-hero__top wk-top">
      <h1 className="b-h1">{t.title}</h1>
      <div className="b-col">
        <p className="b-lead">{t.lead}</p>
        <WhatsAppAction message={quoteMessage} track="Client work hero">
          {quote}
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
              <h2 className="b-h2">{filtered ? t.foundHeading : t.heading}</h2>
              <ListSearch filter={filter} label={t.searchLabel} placeholder={t.searchExample} anchor="#projects" />
            </div>
            <TopicFilter filter={filter} tagLists={work.map(projectTags)} allLabel={t.all} />
            <p className="b-note" aria-live="polite">
              {t.found(matches.length, filter.tag !== 'all' ? filter.tagLabel : '', filter.query.trim())}
            </p>
          </div>
          {visible.length > 0 ? (
            <ProjectGrid projects={visible} columns={3} />
          ) : (
            <NothingFound
              title={filtered ? t.nothing : t.empty}
              text={t.nothingText}
              cta={t.nothingCta}
              message={filtered ? t.nothingMessage(query.trim() || filter.tagLabel) : quoteMessage}
              track="Client work empty search"
              allHref="/portfolio"
              filtered={filtered}
              showAll={t.showAll}
            />
          )}
          <ListPages filter={filter} page={currentPage} total={totalPages} anchor="#projects" />
        </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two wk-even">
          <figure className="b-quote" data-tone="pink">
            <blockquote>“{praise.text}”</blockquote>
            <figcaption>
              <strong>{praise.name}</strong>
              <span>{praise.role}</span>
            </figcaption>
          </figure>
          <AnswerPicker question={t.needHeading} heading="h2" options={t.needs} cta={quote} track="Client work picker" />
        </div>
      </section>

      <TemplateSpotlight place="Client work" first="putar" />

      {own.length > 0 ? (
        <section className="b-sec b-sec--edge b-stack" data-tone="paper" id="own">
          <div className="b-head">
            <h2 className="b-h2">{t.ownHeading}</h2>
            <p className="b-lead wk-lead">{t.ownLead}</p>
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

      <Closing tone="mango" title={t.closing}>
        <WhatsAppAction message={quoteMessage} track="Client work closing" className="b-btn b-btn--lg">
          {quote}
        </WhatsAppAction>
        <span>{reply}</span>
      </Closing>
    </main>
  );
}
