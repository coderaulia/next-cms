import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Closing, Corners } from '@/components/brand';
import { blogCopy } from '@/content/blog';
import { guides, guidesCopy } from '@/content/guides';
import type { BlogPost } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import { AnswerPicker, WhatsAppAction } from './AskOnWhatsApp';
import { GuideCards } from './GuideCards';
import {
  hasRealCover,
  ListPages,
  ListSearch,
  matchesFilter,
  NothingFound,
  PostGrid,
  readFilter,
  readingMinutes,
  titleText,
  TopicFilter
} from './listing';
import { formatDateLabel } from './sectionContent';
import './insights.css';

type BlogPageViewProps = {
  posts: BlogPost[];
  query: string;
  activeTag: string;
  page: number;
  pageSize?: number;
};

function FeaturedPost({ post }: { post: BlogPost }) {
  const picture = hasRealCover(post.coverImage);
  const t = useCopy(blogCopy).list;
  const locale = useLocale();
  return (
    <Link
      href={`/blog/${post.seo.slug}`}
      className={`b-card in-feat${picture ? ' in-feat--pic' : ''}`}
      data-tone="violet"
      data-cursor="view"
    >
      {picture ? <img src={post.coverImage} alt="" decoding="async" /> : null}
      <div className="in-feat__say">
        <h2 className="b-h2--big">{titleText(post.title)}</h2>
        <div className="b-col">
          <p className="b-lead wk-lead">{post.excerpt}</p>
          <span className="b-btn">
            {t.read(readingMinutes(post.content))}
          </span>
          <span className="b-note">{[post.author, formatDateLabel(post.publishedAt || post.updatedAt, locale)].filter(Boolean).join(', ')}</span>
        </div>
      </div>
    </Link>
  );
}

export function BlogPageView({ posts, query, activeTag, page, pageSize = 6 }: BlogPageViewProps) {
  const t = useCopy(blogCopy);
  const g = useCopy(guidesCopy);
  const locale = useLocale();
  const filter = readFilter('/blog', query, activeTag, posts.map((post) => post.tags), locale);
  const filtered = filter.tag !== 'all' || query.trim().length > 0;
  const matches = posts.filter((post) => matchesFilter(post.tags, [post.title, post.excerpt, post.author, ...post.tags].join(' '), filter));

  // The newest match leads page one; the grid and its page numbers count the others.
  const [featured, ...others] = matches;
  const totalPages = Math.max(1, Math.ceil(others.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const visible = others.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <main className="pg-insights">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
        <div className="b-hero__top in-top">
          <h1 className="b-h1 b-h1--mid">{t.list.title}</h1>
          <div className="in-find">
            <p className="b-lead wk-lead">{t.list.lead}</p>
            <ListSearch filter={filter} label={t.list.searchLabel} placeholder={t.list.searchExample} />
            <TopicFilter filter={filter} tagLists={posts.map((post) => post.tags)} allLabel={t.list.allPosts} />
          </div>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack wk-list" data-tone="paper" id="posts">
        {filtered ? (
          <p className="b-lead" aria-live="polite">
            {t.list.found(matches.length, filter.tag !== 'all' ? filter.tagLabel : '', query.trim())}
          </p>
        ) : null}
        {featured ? (
          <>
            {currentPage === 1 ? <FeaturedPost post={featured} /> : null}
            {visible.length > 0 ? <PostGrid posts={visible} /> : null}
          </>
        ) : (
          <NothingFound
            title={filtered ? t.list.nothing : t.list.empty}
            text={t.list.nothingText}
            cta={t.list.send}
            message={filtered ? t.list.askAbout(query.trim() || filter.tagLabel) : t.ask.options[4].message}
            showAll={t.list.showAll}
            track="Insights empty search"
            allHref="/blog"
            filtered={filtered}
          />
        )}
        <ListPages filter={filter} page={currentPage} total={totalPages} anchor="#posts" />
      </section>

      <section className="b-sec" data-tone="plum">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{t.ask.title}</h2>
            <p className="b-lead wk-lead">{t.ask.text}</p>
          </div>
          <AnswerPicker question={t.ask.question} heading="h3" options={t.ask.options} cta={t.list.send} track="Insights question" />
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-col">
          <h2 className="b-h2">{g.band.title}</h2>
          <p className="b-lead">{g.band.text}</p>
        </div>
        <GuideCards guides={guides} heading="h3" />
      </section>

      <Closing tone="mango" title={t.listClosing.title}>
        <WhatsAppAction message={t.listClosing.message} track="Insights closing" className="b-btn b-btn--lg">
          {t.quote}
        </WhatsAppAction>
        <span>{t.listClosing.note}</span>
      </Closing>
    </main>
  );
}
