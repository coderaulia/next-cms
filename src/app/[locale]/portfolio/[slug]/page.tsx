import { draftMode } from 'next/headers';
import { notFound, permanentRedirect, redirect } from 'next/navigation';

import { PortfolioProjectView } from '@/components/pages/PortfolioProjectView';
import { projectTags } from '@/components/pages/listing';
import { PreviewModeBanner } from '@/components/PreviewModeBanner';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { hasIndonesianProject, localizeProject } from '@/content/projectsId';
import { getRedirectByFromPath } from '@/features/cms/contentStore';
import { buildCanonical, buildMetadata, withLanguages } from '@/features/cms/seo';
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
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getPublishedPortfolioProjects();
  return projects.map((project) => ({
    slug: project.seo.slug
  }));
}

export async function generateMetadata({ params }: PortfolioDetailPageProps) {
  const { locale, slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, source] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPortfolioProjectBySlug(slug) : getPublishedPortfolioProjectBySlug(slug)
  ]);
  if (!source) {
    return {
      title: 'Not found'
    };
  }
  const project = localizeProject(source, locale);
  const seo = { ...project.seo, slug: `portfolio/${slug}`, keywords: project.seo.keywords ?? project.tags };
  const metadata = buildMetadata(settings, seo, project.title, project.summary, project.coverImage || undefined);
  return hasIndonesianProject(slug) ? withLanguages(metadata, settings, seo, locale) : metadata;
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { locale, slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, source, allProjects, pages] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPortfolioProjectBySlug(slug) : getPublishedPortfolioProjectBySlug(slug),
    isPreview ? getPreviewPortfolioProjects() : getPublishedPortfolioProjects(),
    isPreview ? getPreviewPages() : getPublishedPages()
  ]);
  if (!source) {
    const r = await getRedirectByFromPath(`/portfolio/${slug}`);
    if (r) {
      if (r.type === '301' || r.type === '308') permanentRedirect(r.toPath);
      redirect(r.toPath);
    }
    notFound();
  }

  const project = localizeProject(source, locale);
  const inIndonesian = locale === 'id' && hasIndonesianProject(slug);
  const language = inIndonesian ? 'id' : 'en';
  const canonical = inIndonesian
    ? new URL(`/id/portfolio/${slug}`, settings.baseUrl).toString()
    : buildCanonical(settings.baseUrl, `portfolio/${slug}`, project.seo.canonical);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    image: [project.seo.socialImage, project.coverImage, settings.defaultOgImage].find(hasSharePicture),
    url: canonical,
    inLanguage: language,
    datePublished: isoDate(project.publishedAt || project.updatedAt),
    dateModified: isoDate(project.updatedAt),
    creator: {
      '@type': 'Organization',
      name: settings.organizationName
    },
    keywords: projectTags(project).join(', ')
  };

  const breadcrumbs = breadcrumbSchema(settings, language, [
    { name: placeNames(language).portfolio, path: '/portfolio' },
    { name: project.title, path: `/portfolio/${project.seo.slug}` }
  ]);

  const related = allProjects
    .filter((row) => row.id !== project.id)
    .sort((a, b) => {
      const aScore = projectTags(a).some((tag) => project.tags.includes(tag)) ? 1 : 0;
      const bScore = projectTags(b).some((tag) => project.tags.includes(tag)) ? 1 : 0;
      if (aScore !== bScore) return bScore - aScore;
      return a.updatedAt < b.updatedAt ? 1 : -1;
    })
    .slice(0, 3)
    .map((row) => localizeProject(row, locale));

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
