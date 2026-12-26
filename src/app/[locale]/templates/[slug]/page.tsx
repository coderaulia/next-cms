import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BrandContactProvider } from '@/components/brand';
import { TemplatePreviewShell } from '@/components/pages/TemplatePreviewShell';
import { getTemplate, getTemplateMetadata, getAllTemplates } from '@/components/templates/registry';
import { localizeTemplate, templatesCopy } from '@/content/templates';
import { getSiteSettings } from '@/features/cms/publicApi';
import { copyFor } from '@/i18n/pageCopy';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const source = getTemplateMetadata(slug);
  if (!source) return {};
  const template = localizeTemplate(source, locale);
  return {
    title: copyFor(templatesCopy, locale).preview.seoTitle(template.name, template.trade, template.group === 'Mobile apps'),
    description: template.description,
    robots: { index: false },
  };
}

export default async function TemplatePreviewPage({ params }: Props) {
  const { locale, slug } = await params;
  const entry = getTemplate(slug);

  if (!entry) notFound();

  const { component: Component, ...meta } = entry;
  const settings = await getSiteSettings();

  return (
    <BrandContactProvider whatsappHref={settings.contact.whatsappHref || settings.social.chatHref || ''}>
      <TemplatePreviewShell template={localizeTemplate(meta, locale)}>{Component ? <Component /> : null}</TemplatePreviewShell>
    </BrandContactProvider>
  );
}
