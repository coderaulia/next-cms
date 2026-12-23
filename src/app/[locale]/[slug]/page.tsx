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
import { customPageRegistry } from '@/config/custom-pages';
import { isReservedPublicSlug, isServiceDetailPageId } from '@/config/site-profile';
import { getRedirectByFromPath } from '@/features/cms/contentStore';
import { buildMetadata } from '@/features/cms/seo';
import {
  getPreviewPageBySlug,
  getPreviewPortfolioProjects,
  getPublishedPageBySlug,
  getPublishedPages,
  getPublishedPortfolioProjects,
  getSiteSettings
} from '@/features/cms/publicApi';

type DynamicPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const pages = await getPublishedPages();
  return pages
    .filter((page) => page.seo.slug.trim().length > 0 && !isReservedPublicSlug(page.seo.slug))
    .map((page) => ({
      slug: page.seo.slug
    }));
}

export async function generateMetadata({ params }: DynamicPageProps) {
  const { slug } = await params;
  if (isReservedPublicSlug(slug)) return {};
  const isPreview = (await draftMode()).isEnabled;
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewPageBySlug(slug) : getPublishedPageBySlug(slug)
  ]);
  if (!page) return { title: 'Page not found' };
  return buildMetadata(settings, page.seo, page.title, page.seo.metaDescription);
}

export default async function DynamicLandingPage({ params }: DynamicPageProps) {
  const { slug } = await params;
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
    return (
      <>
        {previewBanner}
        <ServiceDetailPageView page={page} portfolioProjects={portfolioProjects} />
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
