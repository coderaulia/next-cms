import { notFound, redirect } from 'next/navigation';

import { AboutPageView } from '@/components/pages/AboutPageView';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { getPublishedPage, getSiteSettings } from '@/features/cms/publicApi';
import { localizedSeo } from '@/i18n/localizedSeo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [settings, page] = await Promise.all([getSiteSettings(), getPublishedPage('about')]);
  if (!page) {
    return {
      title: 'Not found'
    };
  }
  const seo = await localizedSeo(page.seo, locale, 'about');
  return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
}

export default async function AboutPage() {
  const page = await getPublishedPage('about');
  if (!page) notFound();
  if (page.seo.slug && page.seo.slug !== 'about') {
    redirect(`/${page.seo.slug}`);
  }
  return <AboutPageView page={page} />;
}
