import { PortfolioPageView } from '@/components/pages/PortfolioPageView';
import { portfolioCopy } from '@/content/portfolio';
import { localizeProject } from '@/content/projectsId';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { getPublishedPortfolioProjects, getSiteSettings } from '@/features/cms/publicApi';
import { copyFor } from '@/i18n/pageCopy';

type PortfolioListPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    tag?: string;
    page?: string;
  }>;
};

export async function generateMetadata({ params }: Pick<PortfolioListPageProps, 'params'>) {
  const [{ locale }, settings] = await Promise.all([params, getSiteSettings()]);
  const { title, description } = copyFor(portfolioCopy, locale).seo;
  const seo = {
    metaTitle: title,
    metaDescription: description,
    slug: 'portfolio',
    canonical: '',
    socialImage: settings.defaultOgImage,
    noIndex: false,
    keywords: ['portfolio case study', 'web development portfolio', 'digital agency projects']
  };
  return withLanguages(buildMetadata(settings, seo, title, description), settings, seo, locale);
}

export default async function PortfolioListPage({ params: routeParams, searchParams }: PortfolioListPageProps) {
  const [{ locale }, params, settings, projects] = await Promise.all([
    routeParams,
    searchParams,
    getSiteSettings(),
    getPublishedPortfolioProjects()
  ]);

  const query = params.q ?? '';
  const activeTag = params.tag ?? 'all';
  const page = Number.parseInt(params.page ?? '1', 10);
  const pageSize = Math.max(12, Math.min(settings.reading.postsPerPage, 24));

  return (
    <PortfolioPageView
      projects={projects.map((project) => localizeProject(project, locale))}
      query={query}
      activeTag={activeTag}
      page={Number.isNaN(page) ? 1 : page}
      pageSize={pageSize}
    />
  );
}

