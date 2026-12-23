import type { Metadata } from 'next';

import { TemplatesPageView } from '@/components/pages/TemplatesPageView';
import { getAllTemplateMetadata } from '@/components/templates/registry';
import { servicePricesMillion } from '@/config/offers';

const templates = getAllTemplateMetadata();
const price = `IDR ${servicePricesMillion['service-website-development']} million`;
const title = `Website templates from ${price} | Vanaila`;
const description = `Choose from ${templates.length} website templates for restaurants, shops, clinics and hotels. We add your name, words and pictures. From ${price}.`;

export const metadata: Metadata = {
  alternates: { canonical: '/templates' },
  title,
  description,
  openGraph: { title, description }
};

export default function TemplatesPage() {
  return <TemplatesPageView templates={templates} />;
}
