import { draftMode } from 'next/headers';
import { notFound, permanentRedirect, redirect } from 'next/navigation';

import { MarketingPageRenderer } from '@/components/MarketingPageRenderer';
import { PreviewModeBanner } from '@/components/PreviewModeBanner';
import { AboutPageView } from '@/components/pages/AboutPageView';
import { ContactPageView } from '@/components/pages/ContactPageView';
import { PartnershipPageView } from '@/components/pages/PartnershipPageView';
import { ProductHrisPageView } from '@/components/pages/ProductHrisPageView';
import { ServiceDetailPageView } from '@/components/pages/ServiceDetailPageView';
import { ServicePageView } from '@/components/pages/ServicePageView';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { customPageRegistry } from '@/config/custom-pages';
import { pricesToDollars } from '@/config/offers';
import { isReservedPublicSlug, isServiceDetailPageId, type ServiceDetailPageId } from '@/config/site-profile';
import { guideForService } from '@/content/guides';
import { partnershipSeoId } from '@/content/partnership';
import { localizeServicePage } from '@/content/localizeServicePage';
import { servicePagesId } from '@/content/servicePagesId';
import { demoVideos, ownVideos } from '@/config/videos';
import { copyFor } from '@/i18n/pageCopy';
import { getRedirectByFromPath } from '@/features/cms/contentStore';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { serviceSchemas, videoSchemas } from '@/features/cms/structuredData';
import type { LandingPage } from '@/features/cms/types';
import {
  getPreviewPageBySlug,
  getPreviewPortfolioProjects,
  getPublishedPageBySlug,
  getPublishedPages,
  getPublishedPortfolioProjects,
  getSiteSettings
} from '@/features/cms/publicApi';

type DynamicPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const pages = await getPublishedPages();
  return pages
    .filter((page) => page.seo.slug.trim().length > 0 && !isReservedPublicSlug(page.seo.slug))
    .map((page) => ({
      slug: page.seo.slug
    }));
}

/** The search title and description of a service page: English from the CMS, with dollar prices; Indonesian from the code. */
function serviceSeo(page: LandingPage, id: ServiceDetailPageId, locale: string) {
  if (locale === 'id') {
    const { title, description } = servicePagesId[id].seo;
    return { ...page.seo, metaTitle: title, metaDescription: description };
  }
  return { ...page.seo, metaDescription: pricesToDollars(page.seo.metaDescription, id) };
}

export async function generateMetadata({ params }: DynamicPageProps) {
  const { locale, slug } = await params;
  if (isReservedPublicSlug(slug)) return {};
  const isPreview = (await draftMode()).isEnabled;
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPageBySlug(slug) : getPublishedPageBySlug(slug)
  ]);
  if (!page) return { title: 'Page not found' };
  if (isServiceDetailPageId(page.id)) {
    const seo = serviceSeo(page, page.id, locale);
    return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
  }
  if (page.id === 'partnership') {
    const { title, description } = partnershipSeoId;
    const seo = locale === 'id' ? { ...page.seo, metaTitle: title, metaDescription: description } : page.seo;
    return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
  }
  return buildMetadata(settings, page.seo, page.title, pricesToDollars(page.seo.metaDescription));
}

export default async function DynamicLandingPage({ params }: DynamicPageProps) {
  const { locale, slug } = await params;
  if (isReservedPublicSlug(slug)) notFound();
  const isPreview = (await draftMode()).isEnabled;
  const [page, settings] = await Promise.all([
    isPreview ? getPreviewPageBySlug(slug) : getPublishedPageBySlug(slug),
    getSiteSettings()
  ]);
  if (!page) {
    const r = await getRedirectByFromPath(`/${slug}`);
    if (r) {
      if (r.type === '301' || r.type === '308') permanentRedirect(r.toPath);
      redirect(r.toPath);
    }
    notFound();
  }

  const previewBanner = isPreview ? <PreviewModeBanner path={`/${slug}`} /> : null;

  if (page.id === 'about') {
    return (
      <>
        {previewBanner}
        <AboutPageView page={page} />
      </>
    );
  }
  if (page.id === 'service') {
    return (
      <>
        {previewBanner}
        <ServicePageView page={page} />
      </>
    );
  }
  if (page.id === 'product-hris') {
    return (
      <>
        {previewBanner}
        <ProductHrisPageView />
      </>
    );
  }
  if (page.id === 'partnership') {
    return (
      <>
        {previewBanner}
        <PartnershipPageView page={page} />
      </>
    );
  }
  if (isServiceDetailPageId(page.id)) {
    const portfolioProjects = await (isPreview ? getPreviewPortfolioProjects() : getPublishedPortfolioProjects());
    const { metaTitle, metaDescription } = serviceSeo(page, page.id, locale);
    const schemas = [
      ...serviceSchemas(settings, locale, {
        pageId: page.id,
        path: `/${page.seo.slug}`,
        title: metaTitle || page.title,
        description: metaDescription
      }),
      ...(page.id === 'service-marketing-videos' ? videoSchemas(settings, locale, [...demoVideos, ...ownVideos]) : [])
    ];
    const guide = guideForService(page.id);
    return (
      <>
        {previewBanner}
        <SeoJsonLd data={schemas} />
        <ServiceDetailPageView
          {...localizeServicePage({ ...page, id: page.id }, locale)}
          pageId={page.id}
          portfolioProjects={portfolioProjects}
          guide={guide && { slug: guide.slug, title: copyFor(guide.copy, locale).title }}
        />
      </>
    );
  }
  if (page.id === 'contact') {
    return (
      <>
        {previewBanner}
        <ContactPageView page={page} settings={settings} />
      </>
    );
  }

  const customEntry = customPageRegistry.find((r) => r.id === (page.id as string));
  if (customEntry) {
    const View = await customEntry.loadView();
    return (
      <>
        {previewBanner}
        <View />
      </>
    );
  }

  return (
    <>
      {previewBanner}
      <MarketingPageRenderer page={page} />
    </>
  );
}
