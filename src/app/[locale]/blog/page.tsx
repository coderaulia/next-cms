import { BlogPageView } from '@/components/pages/BlogPageView';
import { blogCopy } from '@/content/blog';
import { localizePosts } from '@/content/postsId';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { getPublishedBlogPosts, getSiteSettings } from '@/features/cms/publicApi';
import { copyFor } from '@/i18n/pageCopy';

type BlogListPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    /** Used by the SearchAction in the site's structured data. */
    query?: string;
    tag?: string;
    page?: string;
  }>;
};

export async function generateMetadata({ params }: Pick<BlogListPageProps, 'params'>) {
  const [{ locale }, settings] = await Promise.all([params, getSiteSettings()]);
  const { title, description } = copyFor(blogCopy, locale).seo;
  const seo = {
    metaTitle: title,
    metaDescription: description,
    slug: 'blog',
    canonical: '',
    socialImage: settings.defaultOgImage,
    noIndex: false,
    keywords: ['web development insights', 'technical seo', 'digital growth strategy', 'custom software']
  };
  return withLanguages(buildMetadata(settings, seo, title, description), settings, seo, locale);
}

export default async function BlogListPage({ params: routeParams, searchParams }: BlogListPageProps) {
  const [{ locale }, params, settings, posts] = await Promise.all([
    routeParams,
    searchParams,
    getSiteSettings(),
    getPublishedBlogPosts()
  ]);
  const query = params.q ?? params.query ?? '';
  const activeTag = params.tag ?? 'all';
  const page = Number.parseInt(params.page ?? '1', 10);
  // Cap at 9 so the archive grid stays in complete 3-column rows.
  const pageSize = Math.max(1, Math.min(settings.reading.postsPerPage, 9));

  return (
    <BlogPageView
      posts={localizePosts(posts, locale)}
      query={query}
      activeTag={activeTag}
      page={Number.isNaN(page) ? 1 : page}
      pageSize={pageSize}
    />
  );
}

