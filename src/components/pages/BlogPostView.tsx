import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';

import { Action, Closing, Corners } from '@/components/brand';
import { postPricesToDollars, priceInMillions, servicePricesMillion } from '@/config/offers';
import { spotlightCopy, spotlightFor } from '@/config/spotlight';
import { templateAsset } from '@/config/template-asset';
import { blogCopy } from '@/content/blog';
import type { BlogPost } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { copyFor, useCopy } from '@/i18n/pageCopy';

import { PostQuestion, WhatsAppAction } from './AskOnWhatsApp';
import { hasRealCover, listUrl, PostGrid, readingMinutes, titleText, topicLabel } from './listing';
import { formatDateLabel } from './sectionContent';
import { SharePost } from './SharePost';
import './insights-post.css';

type BlogPostViewProps = {
  post: BlogPost;
  related: BlogPost[];
  /** Full public address of the post, for the share links. */
  url: string;
};

const topicHref = (tag: string) => listUrl({ path: '/blog', query: '', tag: tag.trim().toLowerCase() });

export function BlogPostView({ post, related, url }: BlogPostViewProps) {
  const { name, minRead, quote, list: { allPosts }, post: t } = useCopy(blogCopy);
  const quoteMessage = t.quoteMessage(post.title);
  const locale = useLocale();
  const websitePrice = copyFor(priceInMillions, locale)(servicePricesMillion['service-website-development']);
  const design = spotlightFor(post.id);
  const date = formatDateLabel(post.publishedAt || post.updatedAt, locale);

  return (
    <main className="pg-insights-post">
      <section className="b-hero b-hero--plain" data-tone="violet" style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
        <div className="b-hero__top">
          <nav className="b-crumb" aria-label={t.breadcrumb}>
            <Link href="/blog">{name}</Link>
            {post.tags[0] ? <Link href={topicHref(post.tags[0])}>{topicLabel(post.tags[0])}</Link> : null}
          </nav>
          <h1 className="b-h1--mid">{titleText(post.title)}</h1>
          <p className="b-lead wk-lead">{post.excerpt}</p>
          <p>{[post.author, date, minRead(readingMinutes(post.content))].filter(Boolean).join(', ')}</p>
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="paper">
        {hasRealCover(post.coverImage) ? <img className="in-cover" src={post.coverImage} alt="" decoding="async" /> : null}
        <div className="in-body">
          <div>
            <article className="b-prose">
              {/* The page title is the only h1, so a "# heading" in the post becomes an h2. */}
              <ReactMarkdown components={{ h1: 'h2' }}>{locale === 'id' ? post.content : postPricesToDollars(post.content)}</ReactMarkdown>
            </article>
            <SharePost title={post.title} url={url} />
          </div>
          <aside className="in-side">
            <div className="b-card" data-tone="mango">
              <h2 className="b-h3">{t.buildTitle}</h2>
              <p>{t.buildText(websitePrice)}</p>
              <WhatsAppAction message={quoteMessage} track="Insights post sidebar">
                {quote}
              </WhatsAppAction>
            </div>
            <div className="b-card in-design" data-tone="white">
              <Link href={`/templates/${design.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="view">
                <img src={templateAsset(design.image)} alt="" width={1440} height={900} loading="lazy" decoding="async" />
              </Link>
              <h2 className="b-h4">{t.designTitle}</h2>
              <p>
                {copyFor(design.trade, locale)}: {copyFor(design.line, locale)}
              </p>
              <div className="in-design__go">
                <Action href={`/templates/${design.slug}`} track={`Insights post design: ${design.name}`} className="b-link">
                  {t.tryLive}
                </Action>
                <Action href="/templates" track="Insights post: all designs" className="b-link">
                  {copyFor(spotlightCopy, locale).all}
                </Action>
              </div>
            </div>
            {post.tags.length > 0 ? (
              <nav className="b-pills" aria-label={t.tags}>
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
            <h2 className="b-h2--big">{t.stuckTitle}</h2>
            <p className="b-lead wk-lead">{t.stuckText}</p>
          </div>
          <PostQuestion postTitle={post.title} />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="b-sec b-stack" data-tone="paper">
          <div className="wk-tools__top">
            <h2 className="b-h2">{t.next}</h2>
            <Link className="b-link" href="/blog">
              {allPosts}
            </Link>
          </div>
          <PostGrid posts={related} />
        </section>
      ) : null}

      <Closing tone="coral" title={t.closing}>
        <WhatsAppAction message={quoteMessage} track="Insights post closing" className="b-btn b-btn--lg">
          {quote}
        </WhatsAppAction>
        <span>{t.from(websitePrice)}</span>
      </Closing>
    </main>
  );
}
