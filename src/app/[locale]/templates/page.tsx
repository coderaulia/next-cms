import type { Metadata } from 'next';

import { TemplatesPageView } from '@/components/pages/TemplatesPageView';
import { getAllTemplateMetadata, templateGroups } from '@/components/templates/registry';
import { sharePicture } from '@/features/cms/sharePictures';
import { englishPagePrice, servicePricesMillion } from '@/config/offers';

const templates = getAllTemplateMetadata();

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const price = englishPagePrice((await params).locale)(servicePricesMillion['service-website-development']);
  const title = `Website and app templates from ${price} | Vanaila`;
  const description = `Choose from ${templates.length} website and mobile app templates for restaurants, shops, clinics and hotels. We add your name, words and pictures. From ${price}.`;
  const images = [sharePicture('templates')];
  return {
    alternates: { canonical: '/templates' },
    title,
    description,
    openGraph: { title, description, images },
    twitter: { card: 'summary_large_image', title, description, images }
  };
}

type TemplatesPageProps = { searchParams: Promise<{ for?: string | string[] }> };

export default async function TemplatesPage({ searchParams }: TemplatesPageProps) {
  // /templates?for=mobile-apps opens with that filter on.
  const wanted = (await searchParams).for;
  const group = templateGroups.find((name) => name.toLowerCase().replace(/ /g, '-') === wanted) ?? null;
  // The key makes a link to another filter start the page anew.
  return <TemplatesPageView key={group ?? 'all'} templates={templates} initialGroup={group} />;
}
