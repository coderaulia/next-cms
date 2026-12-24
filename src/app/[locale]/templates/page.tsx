import type { Metadata } from 'next';

import { TemplatesPageView } from '@/components/pages/TemplatesPageView';
import { getAllTemplateMetadata, templateGroups } from '@/components/templates/registry';
import { servicePricesMillion } from '@/config/offers';

const templates = getAllTemplateMetadata();
const price = `IDR ${servicePricesMillion['service-website-development']} million`;
const title = `Website and app templates from ${price} | Vanaila`;
const description = `Choose from ${templates.length} website and mobile app templates for restaurants, shops, clinics and hotels. We add your name, words and pictures. From ${price}.`;

export const metadata: Metadata = {
  alternates: { canonical: '/templates' },
  title,
  description,
  openGraph: { title, description }
};

type TemplatesPageProps = { searchParams: Promise<{ for?: string | string[] }> };

export default async function TemplatesPage({ searchParams }: TemplatesPageProps) {
  // /templates?for=mobile-apps opens with that filter on.
  const wanted = (await searchParams).for;
  const group = templateGroups.find((name) => name.toLowerCase().replace(/ /g, '-') === wanted) ?? null;
  // The key makes a link to another filter start the page anew.
  return <TemplatesPageView key={group ?? 'all'} templates={templates} initialGroup={group} />;
}
