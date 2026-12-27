import { notFound } from 'next/navigation';

import { GuidePageView } from '@/components/pages/GuidePageView';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { guideFor, guides } from '@/content/guides';
import { getSiteSettings } from '@/features/cms/publicApi';
import { sharePicture } from '@/features/cms/sharePictures';
import { guideSchemas } from '@/features/cms/structuredData';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  const guide = guideFor(slug);
  return guide ? pageMetadata(params, guide.copy, `/guides/${slug}`, sharePicture(`guides/${slug}`, locale)) : {};
}

export default async function GuidePage({ params }: PageProps) {
  const { locale, slug } = await params;
  const guide = guideFor(slug);
  if (!guide) notFound();
  return (
    <>
      <SeoJsonLd data={guideSchemas(await getSiteSettings(), locale, guide)} />
      <GuidePageView guide={guide} />
    </>
  );
}
