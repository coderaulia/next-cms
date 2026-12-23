import { notFound, redirect } from 'next/navigation';

import { ServicePageView } from '@/components/pages/ServicePageView';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { getPublishedPage, getSiteSettings } from '@/features/cms/publicApi';
import { localizedSeo } from '@/i18n/localizedSeo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [settings, page] = await Promise.all([getSiteSettings(), getPublishedPage('service')]);
  if (!page) {
    return {
      title: 'Not found'
    };
  }
  const seo = await localizedSeo(page.seo, locale, 'service');
  return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
}

export default async function ServicePage() {
  const page = await getPublishedPage('service');
  if (!page) notFound();
  if (page.seo.slug && page.seo.slug !== 'service') {
    redirect(`/${page.seo.slug}`);
  }
  return <ServicePageView page={page} />;
}
