import { BlogPageView } from '@/components/pages/BlogPageView';
import { buildMetadata } from '@/features/cms/seo';
import { getPublishedBlogPosts, getSiteSettings } from '@/features/cms/publicApi';

type BlogListPageProps = {
  searchParams: Promise<{
    q?: string;
    /** Used by the SearchAction in the site's structured data. */
    query?: string;
    tag?: string;
    page?: string;
  }>;
};

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata(
    settings,
    {
      metaTitle: 'Insights: Web Development, SEO and Custom Software Notes',
      metaDescription: 'Short, practical posts on web development, SEO, website performance and custom software, so you know what to ask for before you pay.',
      slug: 'blog',
      canonical: '',
      socialImage: settings.defaultOgImage,
      noIndex: false,
      keywords: ['web development insights', 'technical seo', 'digital growth strategy', 'custom software']
    },
    'Insights: Web Development, SEO and Custom Software Notes',
    'Short, practical posts on web development, SEO, website performance and custom software, so you know what to ask for before you pay.'
  );
}

export default async function BlogListPage({ searchParams }: BlogListPageProps) {
  const [params, settings, posts] = await Promise.all([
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
      posts={posts}
      query={query}
      activeTag={activeTag}
      page={Number.isNaN(page) ? 1 : page}
      pageSize={pageSize}
    />
  );
}

