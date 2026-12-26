import { draftMode } from 'next/headers';
import { notFound, permanentRedirect, redirect } from 'next/navigation';

import { PortfolioProjectView } from '@/components/pages/PortfolioProjectView';
import { isConceptProject } from '@/components/pages/listing';
import { PreviewModeBanner } from '@/components/PreviewModeBanner';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { getRedirectByFromPath } from '@/features/cms/contentStore';
import { buildCanonical, buildMetadata } from '@/features/cms/seo';
import { hasSharePicture } from '@/features/cms/sharePictures';
import { breadcrumbSchema, isoDate, placeNames } from '@/features/cms/structuredData';
import {
  getPreviewPages,
  getPreviewPortfolioProjectBySlug,
  getPreviewPortfolioProjects,
  getPublishedPages,
  getPublishedPortfolioProjectBySlug,
  getPublishedPortfolioProjects,
  getSiteSettings
} from '@/features/cms/publicApi';
import { getFallbackServiceHref, getServiceLabel, isServiceDetailPageId } from '@/features/cms/servicePages';
import type { ServiceDetailPageId } from '@/features/cms/types';

type PortfolioDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getPublishedPortfolioProjects();
  return projects.map((project) => ({
    slug: project.seo.slug
  }));
}

export async function generateMetadata({ params }: PortfolioDetailPageProps) {
  const { slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, project] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPortfolioProjectBySlug(slug) : getPublishedPortfolioProjectBySlug(slug)
  ]);
  if (!project) {
    return {
      title: 'Not found'
    };
  }
  return buildMetadata(
    settings,
    { ...project.seo, slug: `portfolio/${project.seo.slug}`, keywords: project.seo.keywords ?? project.tags },
    project.title,
    project.summary,
    project.coverImage || undefined
  );
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, project, allProjects, pages] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPortfolioProjectBySlug(slug) : getPublishedPortfolioProjectBySlug(slug),
    isPreview ? getPreviewPortfolioProjects() : getPublishedPortfolioProjects(),
    isPreview ? getPreviewPages() : getPublishedPages()
  ]);
  if (!project) {
    const r = await getRedirectByFromPath(`/portfolio/${slug}`);
    if (r) {
      if (r.type === '301' || r.type === '308') permanentRedirect(r.toPath);
      redirect(r.toPath);
    }
    notFound();
  }

  const canonical = buildCanonical(settings.baseUrl, `portfolio/${project.seo.slug}`, project.seo.canonical);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    image: [project.seo.socialImage, project.coverImage, settings.defaultOgImage].find(hasSharePicture),
    url: canonical,
    datePublished: isoDate(project.publishedAt || project.updatedAt),
    dateModified: isoDate(project.updatedAt),
    creator: {
      '@type': 'Organization',
      name: settings.organizationName
    },
    keywords: project.tags.join(', ')
  };

  const breadcrumbs = breadcrumbSchema(settings, 'en', [
    { name: placeNames('en').portfolio, path: '/portfolio' },
    { name: project.title, path: `/portfolio/${project.seo.slug}` }
  ]);

  const related = allProjects
    .filter((row) => row.id !== project.id)
    .sort((a, b) => {
      // Concept projects stay together, so they never push client work aside.
      const kind = Number(isConceptProject(b) === isConceptProject(project)) - Number(isConceptProject(a) === isConceptProject(project));
      if (kind !== 0) return kind;
      const aScore = a.tags.some((tag) => project.tags.includes(tag)) ? 1 : 0;
      const bScore = b.tags.some((tag) => project.tags.includes(tag)) ? 1 : 0;
      if (aScore !== bScore) return bScore - aScore;
      return a.updatedAt < b.updatedAt ? 1 : -1;
    })
    .slice(0, 3);

  const servicePages = pages.filter(
    (page): page is (typeof pages)[number] & { id: ServiceDetailPageId } => isServiceDetailPageId(page.id)
  );

  const pageMap = new Map(
    servicePages.map((page) => [
      page.id,
      {
        href: page.seo.slug ? `/${page.seo.slug}` : getFallbackServiceHref(page.id),
        label: page.title || page.navLabel || getServiceLabel(page.id)
      }
    ])
  );

  const relatedServiceId = (project.relatedServicePageIds ?? []).find((id) => pageMap.has(id));
  const relatedServiceLink = relatedServiceId ? pageMap.get(relatedServiceId) ?? null : null;

  return (
    <>
      {isPreview ? <PreviewModeBanner path={`/portfolio/${slug}`} /> : null}
      <SeoJsonLd data={[jsonLd, breadcrumbs]} />
      <PortfolioProjectView project={project} related={related} relatedServiceLink={relatedServiceLink} />
    </>
  );
}
