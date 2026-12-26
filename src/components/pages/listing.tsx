import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';

import type { Tone } from '@/components/brand';
import { blogCopy } from '@/content/blog';
import { portfolioCopy } from '@/content/portfolio';
import { projectTopic } from '@/content/projectsId';
import type { BlogPost, PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { copyFor, useCopy } from '@/i18n/pageCopy';

import { WhatsAppAction } from './AskOnWhatsApp';
import { formatDateLabel } from './sectionContent';
import './listing.css';

const cardTones: Tone[] = ['mango', 'sky', 'coral', 'pink'];

/** False for empty covers and the generated placeholder drawings; those get a title card instead. */
export function hasRealCover(url: string) {
  return url.trim().length > 0 && !url.endsWith('-cover.svg') && !url.includes('placehold.co');
}

const ownPages = /^\/(psikotest|hris|flowraze|lms|atelier|vanailachat|muzikplayer|templates)(\/|$)/;
const ownTitles: [RegExp, string][] = [
  [/^(vanaila )?psikotest\b/i, '/psikotest'],
  [/^vanaila hris\b/i, '/hris'],
  [/^flowraze\b/i, '/flowraze'],
  [/^vanaila lms\b/i, '/lms'],
  [/^vanaila studio\b/i, '/atelier'],
  [/^vanaila ?chat\b/i, '/vanailachat'],
  [/^muzik ?player\b/i, '/muzikplayer']
];

/**
 * The page of our own product or template that a project is about, or null for other work.
 * Falls back to the title, because a project may link elsewhere (a repository, the app itself) or nowhere.
 */
export function ownProjectPage(project: PortfolioProject) {
  if (ownPages.test(project.projectUrl)) return project.projectUrl;
  return ownTitles.find(([title]) => title.test(project.title.trim()))?.[1] ?? null;
}

export function isOwnProject(project: PortfolioProject) {
  return ownProjectPage(project) !== null;
}

/** Work we made to show what we can build, without a client behind it. It links to the site under /w. */
export function isConceptProject(project: PortfolioProject) {
  return project.projectUrl.startsWith('/w/');
}

/** A site may still store the label older imports carried. */
export const projectTags = (project: PortfolioProject) => project.tags.filter((tag) => tag !== 'Concept project');

function projectMeta(project: PortfolioProject, locale: string) {
  if (isOwnProject(project)) return ownProjectInfo(project, locale).meta;
  return [project.serviceType, project.industry].filter(Boolean).join(', ');
}

export function ownProjectInfo(project: PortfolioProject, locale: string): { tone: Tone; meta: string; cta: string; href: string } {
  const href = ownProjectPage(project) ?? project.projectUrl;
  const t = copyFor(portfolioCopy, locale).own;
  const cta = t.see(project.title.replace(/^Vanaila /, '').replace(/ - .*$/, ''));
  if (href.startsWith('/templates/')) {
    return {
      tone: 'pink',
      meta: project.relatedServicePageIds.includes('service-secure-online-shops') ? t.shopTemplate : t.websiteTemplate,
      cta: t.openTemplate,
      href
    };
  }
  if (href.startsWith('/psikotest')) {
    return { tone: 'violet', meta: t.psikotest, cta, href };
  }
  if (href.startsWith('/vanailachat')) return { tone: 'ink', meta: t.free, cta, href };
  return { tone: 'plum', meta: t.product, cta, href };
}

export function readingMinutes(content: string) {
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).filter(Boolean).length / 220));
}

export function topicLabel(tag: string) {
  return /^(seo|cms|crm|hr|lms|ai)$/i.test(tag) ? tag.toUpperCase() : tag.charAt(0).toUpperCase() + tag.slice(1);
}

/** Keeps short hyphenated words such as "High-Converting" on one line in large titles. */
export function titleText(title: string): ReactNode {
  return title.split(/(\w{1,8}(?:-\w{1,10})+)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="wk-nb">
        {part}
      </span>
    ) : (
      part
    )
  );
}

/** Gives every item without a cover its own colour, so neighbours never match. */
function withTones<T extends { id: string; coverImage: string }>(items: T[]) {
  const plain = items.filter((item) => !hasRealCover(item.coverImage));
  return items.map((item) => ({ item, tone: hasRealCover(item.coverImage) ? null : cardTones[plain.indexOf(item) % cardTones.length] }));
}

export function ProjectGrid({ projects, columns = 2 }: { projects: PortfolioProject[]; columns?: 2 | 3 }) {
  const locale = useLocale();
  const t = useCopy(portfolioCopy);
  return (
    <div className={`wk-grid ${columns === 3 ? 'wk-grid--3' : 'wk-grid--fill'}`}>
      {withTones(projects).map(({ item, tone }) => (
        <Link
          key={item.id}
          href={`/portfolio/${item.seo.slug}`}
          className={`b-card wk-card${tone ? ' wk-card--plain' : ''}`}
          data-tone={tone ?? 'white'}
          data-cursor="view"
        >
          {tone ? null : <img src={item.coverImage} alt="" loading="lazy" decoding="async" />}
          <div className="wk-text">
            <h3 className="b-h3">{titleText(item.title)}</h3>
            <p className="wk-meta">{projectMeta(item, locale)}</p>
            <p className="wk-sum">{item.summary}</p>
            <span className="b-link">{t.seeProject}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function PostGrid({ posts }: { posts: BlogPost[] }) {
  const t = useCopy(blogCopy);
  const locale = useLocale();
  return (
    <div className="wk-grid wk-grid--3">
      {withTones(posts).map(({ item, tone }) => (
        <Link
          key={item.id}
          href={`/blog/${item.seo.slug}`}
          className={`b-card wk-card${tone ? ' wk-card--plain' : ''}`}
          data-tone={tone ?? 'white'}
          data-cursor="view"
        >
          {tone ? null : <img src={item.coverImage} alt="" loading="lazy" decoding="async" />}
          <div className="wk-text">
            <h3 className="b-h3">{titleText(item.title)}</h3>
            <p className="wk-sum">{item.excerpt}</p>
            <p className="wk-meta">
              {[formatDateLabel(item.publishedAt || item.updatedAt, locale), t.minRead(readingMinutes(item.content))].filter(Boolean).join(', ')}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export type ListFilter = { path: '/portfolio' | '/blog'; query: string; tag: string; tagLabel: string };

/** The address keeps the English topic; portfolio topics are shown in the visitor's language. */
const shownTopic = (path: ListFilter['path'], tag: string, locale: string) =>
  topicLabel(path === '/portfolio' ? projectTopic(tag, locale) : tag);

/** Reads the address parameters; the topic's label comes from the content, because the address holds it in lower case. */
export function readFilter(
  path: ListFilter['path'],
  query: string,
  activeTag: string,
  tagLists: string[][],
  locale: string
): ListFilter {
  const tag = activeTag.trim().toLowerCase() || 'all';
  const original = tagLists.flat().find((item) => item.trim().toLowerCase() === tag);
  return { path, query, tag, tagLabel: shownTopic(path, original?.trim() ?? tag, locale) };
}

/** Keeps the public query parameters: ?q= search, ?tag= topic, ?page= page. */
export function listUrl({ path, query, tag }: Omit<ListFilter, 'tagLabel'>, page = 1) {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (tag !== 'all') params.set('tag', tag);
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

export function matchesFilter(tags: string[], haystack: string, { query, tag }: ListFilter) {
  const tagMatches = tag === 'all' || tags.some((item) => item.trim().toLowerCase() === tag);
  return tagMatches && haystack.toLowerCase().includes(query.trim().toLowerCase());
}

type TopicFilterProps = { filter: ListFilter; tagLists: string[][]; allLabel: string };

/** The most used topics as pills; the others, if any, behind "More topics". */
export function TopicFilter({ filter, tagLists, allLabel }: TopicFilterProps) {
  const t = useCopy(blogCopy).list;
  const locale = useLocale();
  const counts = new Map<string, { label: string; count: number }>();
  for (const tag of tagLists.flat().map((item) => item.trim()).filter(Boolean)) {
    const key = tag.toLowerCase();
    counts.set(key, { label: counts.get(key)?.label ?? shownTopic(filter.path, tag, locale), count: (counts.get(key)?.count ?? 0) + 1 });
  }
  const topics = [...counts].map(([key, value]) => ({ key, ...value })).sort((a, b) => b.count - a.count);
  const shown = topics.slice(0, 5).map(({ key, label }) => ({ key, label }));
  const rest = topics.slice(5).filter((topic) => topic.key !== filter.tag);
  // The chosen topic stays visible, also when it comes from the menu or from an old link.
  if (filter.tag !== 'all' && !shown.some((topic) => topic.key === filter.tag)) {
    shown.push({ key: filter.tag, label: filter.tagLabel });
  }

  const pill = (key: string, label: string) => (
    <Link
      key={key}
      href={listUrl({ ...filter, tag: key })}
      scroll={false}
      className="b-pill"
      aria-current={key === filter.tag ? 'true' : undefined}
    >
      {label}
    </Link>
  );

  return (
    <nav className="b-pills wk-topics" aria-label={t.topics}>
      {pill('all', allLabel)}
      {shown.map((topic) => pill(topic.key, topic.label))}
      {rest.length > 0 ? (
        // The key closes the menu after a topic is chosen.
        <details className="wk-more" key={`more-${filter.tag}`}>
          <summary className="b-pill">{t.moreTopics}</summary>
          <div className="b-card" data-tone="white">
            {rest.map((topic) => pill(topic.key, topic.label))}
          </div>
        </details>
      ) : null}
    </nav>
  );
}

type ListSearchProps = { filter: ListFilter; label: string; placeholder: string; anchor?: string };

/** Plain GET form, so search also works before scripts load. */
export function ListSearch({ filter, label, placeholder, anchor }: ListSearchProps) {
  const t = useCopy(blogCopy).list;
  return (
    <form className="wk-search" role="search" method="get" action={anchor} key={filter.query}>
      {filter.tag !== 'all' ? <input type="hidden" name="tag" value={filter.tag} /> : null}
      <input className="b-input" type="search" name="q" defaultValue={filter.query} aria-label={label} placeholder={placeholder} />
      <button className="b-btn b-btn--sm" type="submit">
        {t.search}
      </button>
    </form>
  );
}

type ListPagesProps = { filter: ListFilter; page: number; total: number; anchor: string };

export function ListPages({ filter, page, total, anchor }: ListPagesProps) {
  const t = useCopy(blogCopy).list;
  if (total < 2) return null;
  const to = (target: number) => `${listUrl(filter, target)}${anchor}`;
  return (
    <nav className="b-pills wk-pages" aria-label={t.pages}>
      {page > 1 ? (
        <Link className="b-pill" href={to(page - 1)} rel="prev">
          {t.previous}
        </Link>
      ) : null}
      {Array.from({ length: total }, (_, index) => index + 1).map((number) => (
        <Link
          key={number}
          className="b-pill"
          href={to(number)}
          aria-label={t.page(number)}
          aria-current={number === page ? 'page' : undefined}
        >
          {number}
        </Link>
      ))}
      {page < total ? (
        <Link className="b-pill" href={to(page + 1)} rel="next">
          {t.next}
        </Link>
      ) : null}
    </nav>
  );
}

type NothingFoundProps = { title: string; text: string; cta: string; message: string; track: string; allHref: string; filtered: boolean; showAll: string };

export function NothingFound({ title, text, cta, message, track, allHref, filtered, showAll }: NothingFoundProps) {
  return (
    <div className="b-card wk-empty" data-tone="white">
      <h3 className="b-h3">{title}</h3>
      <p className="b-lead wk-lead">{text}</p>
      <div className="b-btns">
        <WhatsAppAction message={message} track={track}>
          {cta}
        </WhatsAppAction>
        {filtered ? (
          <Link href={allHref} scroll={false} className="b-btn b-btn--line">
            {showAll}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
