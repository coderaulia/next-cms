import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';

import { Action, Closing, Corners } from '@/components/brand';
import { englishPagePrice, postPricesToDollars, servicePricesMillion } from '@/config/offers';
import { spotlightCopy, spotlightFor } from '@/config/spotlight';
import { templateAsset } from '@/config/template-asset';
import type { BlogPost } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { PostQuestion, WhatsAppAction } from './AskOnWhatsApp';
import { hasRealCover, listUrl, PostGrid, readingMinutes, titleText, topicLabel } from './listing';
import { formatDateLabel } from './sectionContent';
import './insights-post.css';

type BlogPostViewProps = {
  post: BlogPost;
  related: BlogPost[];
};

const topicHref = (tag: string) => listUrl({ path: '/blog', query: '', tag: tag.trim().toLowerCase() });

export function BlogPostView({ post, related }: BlogPostViewProps) {
  const quoteMessage = `Hi Vanaila, I read "${post.title}". I want a quote for a website.`;
  const locale = useLocale();
  const websitePrice = englishPagePrice(locale)(servicePricesMillion['service-website-development']);
  const design = spotlightFor(post.id);
  const date = formatDateLabel(post.publishedAt || post.updatedAt);

  return (
    <main className="pg-insights-post">
      <section className="b-hero b-hero--plain" data-tone="violet" style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
        <div className="b-hero__top">
          <nav className="b-crumb" aria-label="Breadcrumb">
            <Link href="/blog">Insights</Link>
            {post.tags[0] ? <Link href={topicHref(post.tags[0])}>{topicLabel(post.tags[0])}</Link> : null}
          </nav>
          <h1 className="b-h1--mid">{titleText(post.title)}</h1>
          <p className="b-lead wk-lead">{post.excerpt}</p>
          <p>{[post.author, date, `${readingMinutes(post.content)} min read`].filter(Boolean).join(', ')}</p>
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="paper">
        {hasRealCover(post.coverImage) ? <img className="in-cover" src={post.coverImage} alt="" decoding="async" /> : null}
        <div className="in-body">
          <article className="b-prose">
            {/* The page title is the only h1, so a "# heading" in the post becomes an h2. */}
            <ReactMarkdown components={{ h1: 'h2' }}>{locale === 'id' ? post.content : postPricesToDollars(post.content)}</ReactMarkdown>
          </article>
          <aside className="in-side">
            <div className="b-card" data-tone="mango">
              <h2 className="b-h3">Rather have us build it?</h2>
              <p>Landing pages start at {websitePrice}. You get a fixed quote before we start, and the code is yours.</p>
              <WhatsAppAction message={quoteMessage} track="Insights post sidebar">
                Ask for a quote
              </WhatsAppAction>
            </div>
            <div className="b-card in-design" data-tone="white">
              <Link href={`/templates/${design.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="view">
                <img src={templateAsset(design.image)} alt="" width={1440} height={900} loading="lazy" decoding="async" />
              </Link>
              <h2 className="b-h4">Start from a ready design</h2>
              <p>
                {design.trade.en}: {design.line.en}
              </p>
              <div className="in-design__go">
                <Action href={`/templates/${design.slug}`} track={`Insights post design: ${design.name}`} className="b-link">
                  Try it live
                </Action>
                <Action href="/templates" track="Insights post: all designs" className="b-link">
                  {spotlightCopy.en.all}
                </Action>
              </div>
            </div>
            {post.tags.length > 0 ? (
              <nav className="b-pills" aria-label="Topics in this post">
                {post.tags.map((tag) => (
                  <Link key={tag} className="b-pill" href={topicHref(tag)}>
                    {topicLabel(tag)}
                  </Link>
                ))}
              </nav>
            ) : null}
          </aside>
        </div>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">Stuck on your own website?</h2>
            <p className="b-lead wk-lead">
              Tell us what you sell and what isn&apos;t working. A founder reads it and replies within 24 business hours.
            </p>
          </div>
          <PostQuestion postTitle={post.title} />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="b-sec b-stack" data-tone="paper">
          <div className="wk-tools__top">
            <h2 className="b-h2">Read next.</h2>
            <Link className="b-link" href="/blog">
              All posts
            </Link>
          </div>
          <PostGrid posts={related} />
        </section>
      ) : null}

      <Closing tone="coral" title="Get a website that earns its keep.">
        <WhatsAppAction message={quoteMessage} track="Insights post closing" className="b-btn b-btn--lg">
          Ask for a quote
        </WhatsAppAction>
        <span>Landing pages from {websitePrice}.</span>
      </Closing>
    </main>
  );
}
