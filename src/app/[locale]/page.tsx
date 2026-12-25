import { notFound, redirect } from 'next/navigation';

import { VanailaRedesignHome } from '@/components/home/VanailaRedesignHome';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { MarketingPageRenderer } from '@/components/MarketingPageRenderer';
import { homeVideos } from '@/config/videos';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { videoSchemas } from '@/features/cms/structuredData';
import { getPublishedPage, getPublishedPortfolioProjects, getSiteSettings } from '@/features/cms/publicApi';
import { localizedSeo } from '@/i18n/localizedSeo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [settings, page] = await Promise.all([getSiteSettings(), getPublishedPage('home')]);
  if (!page) {
    return {
      title: 'Not found'
    };
  }
  const seo = await localizedSeo(page.seo, locale, 'home');
  return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const [{ locale }, settings, homePage, projects] = await Promise.all([
    params,
    getSiteSettings(),
    getPublishedPage('home'),
    getPublishedPortfolioProjects()
  ]);

  if (settings.reading.homepageDisplay === 'latest_posts') {
    redirect('/blog');
  }

  if (settings.reading.homepagePageId && settings.reading.homepagePageId !== 'home') {
    const targetPage = await getPublishedPage(settings.reading.homepagePageId);
    if (targetPage) {
      redirect(targetPage.seo.slug ? `/${targetPage.seo.slug}` : '/');
    }
  }

  if (!homePage) notFound();
  if (homePage.homeBlocks && homePage.homeBlocks.length > 0) {
    return (
      <>
        <SeoJsonLd data={videoSchemas(settings, locale, homeVideos[locale === 'id' ? 'id' : 'en'])} />
        <VanailaRedesignHome page={homePage} projects={projects} />
      </>
    );
  }
  return <MarketingPageRenderer page={homePage} />;
}
