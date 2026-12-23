import { PortfolioPageView } from '@/components/pages/PortfolioPageView';
import { buildMetadata } from '@/features/cms/seo';
import { getPublishedPortfolioProjects, getSiteSettings } from '@/features/cms/publicApi';

type PortfolioListPageProps = {
  searchParams: Promise<{
    q?: string;
    tag?: string;
    page?: string;
  }>;
};

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata(
    settings,
    {
      metaTitle: 'Portfolio: Web Development and Online Shop Case Studies',
      metaDescription:
        'Portfolio case studies from Vanaila: websites, ecommerce shops and business tools made for clients, plus our own products and templates.',
      slug: 'portfolio',
      canonical: '',
      socialImage: settings.defaultOgImage,
      noIndex: false,
      keywords: ['portfolio case study', 'web development portfolio', 'digital agency projects']
    },
    'Portfolio: Web Development and Online Shop Case Studies',
    'Portfolio case studies from Vanaila: websites, ecommerce shops and business tools made for clients, plus our own products and templates.'
  );
}

export default async function PortfolioListPage({ searchParams }: PortfolioListPageProps) {
  const [params, settings, projects] = await Promise.all([
    searchParams,
    getSiteSettings(),
    getPublishedPortfolioProjects()
  ]);

  const query = params.q ?? '';
  const activeTag = params.tag ?? 'all';
  const page = Number.parseInt(params.page ?? '1', 10);
  const pageSize = Math.max(1, Math.min(settings.reading.postsPerPage, 24));

  return (
    <PortfolioPageView
      projects={projects}
      query={query}
      activeTag={activeTag}
      page={Number.isNaN(page) ? 1 : page}
      pageSize={pageSize}
    />
  );
}

