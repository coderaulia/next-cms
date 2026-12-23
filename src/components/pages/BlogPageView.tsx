import type { CSSProperties } from 'react';

import { Closing, Corners } from '@/components/brand';
import type { BlogPost } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { AnswerPicker, WhatsAppAction, type AnswerOption } from './AskOnWhatsApp';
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

const questions: AnswerOption[] = [
  { label: 'What a website should cost', message: 'Hi Vanaila, I have a question: what should a website cost?' },
  { label: 'How to leave spreadsheets', message: 'Hi Vanaila, I have a question: how do we move our work out of spreadsheets?' },
  { label: 'How to test job candidates', message: 'Hi Vanaila, I have a question: how do we test job candidates?' },
  { label: 'How to stop losing leads', message: 'Hi Vanaila, I have a question: how do we stop losing leads?' },
  { label: 'Something else', message: 'Hi Vanaila, I have a question about my business.' }
];

function FeaturedPost({ post }: { post: BlogPost }) {
  const picture = hasRealCover(post.coverImage);
  const minutes = readingMinutes(post.content);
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
            Read it in {minutes} {minutes === 1 ? 'minute' : 'minutes'}
          </span>
          <span className="b-note">{[post.author, formatDateLabel(post.publishedAt || post.updatedAt)].filter(Boolean).join(', ')}</span>
        </div>
      </div>
    </Link>
  );
}

export function BlogPageView({ posts, query, activeTag, page, pageSize = 6 }: BlogPageViewProps) {
  const filter = readFilter('/blog', query, activeTag, posts.map((post) => post.tags));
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
          <h1 className="b-h1 b-h1--mid">Read this before you build.</h1>
          <div className="in-find">
            <p className="b-lead wk-lead">
              Short, practical notes on websites and online content, so you know what to ask for before you pay for it.
            </p>
            <ListSearch filter={filter} label="Search posts" placeholder="Search by word or topic" />
            <TopicFilter filter={filter} tagLists={posts.map((post) => post.tags)} allLabel="All posts" />
          </div>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack wk-list" data-tone="paper" id="posts">
        {filtered ? (
          <p className="b-lead" aria-live="polite">
            {matches.length} {matches.length === 1 ? 'post' : 'posts'}
            {filter.tag !== 'all' ? ` in ${filter.tagLabel}` : ''}
            {query.trim() ? ` for “${query.trim()}”` : ''}
          </p>
        ) : null}
        {featured ? (
          <>
            {currentPage === 1 ? <FeaturedPost post={featured} /> : null}
            {visible.length > 0 ? <PostGrid posts={visible} /> : null}
          </>
        ) : (
          <NothingFound
            title={filtered ? 'No post on that yet.' : 'The first post is on its way.'}
            text="Send us the question instead. We'll answer it on WhatsApp."
            cta="Send my question"
            message={filtered ? `Hi Vanaila, I have a question about: ${query.trim() || filter.tagLabel}.` : questions[4].message}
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
            <h2 className="b-h2--big">What do you want answered?</h2>
            <p className="b-lead wk-lead">
              Pick a question or bring your own. You get a reply on WhatsApp, and your question may become the next post.
            </p>
          </div>
          <AnswerPicker question="I'd like to know" heading="h3" options={questions} cta="Send my question" track="Insights question" />
        </div>
      </section>

      <Closing tone="mango" title="Done reading? Let us build it.">
        <WhatsAppAction message="Hi Vanaila, I read your posts and I want a quote." track="Insights closing" className="b-btn b-btn--lg">
          Ask for a quote
        </WhatsAppAction>
        <span>Fixed quote before any work starts.</span>
      </Closing>
    </main>
  );
}
