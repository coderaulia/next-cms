import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BrandContactProvider } from '@/components/brand';
import { TemplatePreviewShell } from '@/components/pages/TemplatePreviewShell';
import { getTemplate, getTemplateMetadata, getAllTemplates } from '@/components/templates/registry';
import { getSiteSettings } from '@/features/cms/publicApi';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateMetadata(slug);
  if (!template) return {};
  return {
    title: `${template.name}: ${template.trade} ${template.group === 'Mobile apps' ? 'app' : 'website'} template | Vanaila`,
    description: template.description,
    robots: { index: false },
  };
}

export default async function TemplatePreviewPage({ params }: Props) {
  const { slug } = await params;
  const entry = getTemplate(slug);

  if (!entry) notFound();

  const { component: Component, ...meta } = entry;
  const settings = await getSiteSettings();

  return (
    <BrandContactProvider whatsappHref={settings.contact.whatsappHref || settings.social.chatHref || ''}>
      <TemplatePreviewShell template={meta}>{Component ? <Component /> : null}</TemplatePreviewShell>
    </BrandContactProvider>
  );
}
