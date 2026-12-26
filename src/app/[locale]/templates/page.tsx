import type { Metadata } from 'next';

import { TemplatesPageView } from '@/components/pages/TemplatesPageView';
import { getAllTemplateMetadata, templateGroups } from '@/components/templates/registry';
import { localizeTemplate, templatesCopy } from '@/content/templates';
import { sharePicture } from '@/features/cms/sharePictures';
import { pageMetadata } from '@/i18n/pageMetadata';

const templates = getAllTemplateMetadata();
const seo = { en: { seo: templatesCopy.en.seo(templates.length) }, id: { seo: templatesCopy.id.seo(templates.length) } };

type TemplatesPageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ for?: string | string[] }> };

export async function generateMetadata({ params }: Pick<TemplatesPageProps, 'params'>): Promise<Metadata> {
  return pageMetadata(params, seo, '/templates', sharePicture('templates', (await params).locale));
}

export default async function TemplatesPage({ params, searchParams }: TemplatesPageProps) {
  // /templates?for=mobile-apps opens with that filter on, in both languages.
  const [{ locale }, { for: wanted }] = await Promise.all([params, searchParams]);
  const group = templateGroups.find((name) => name.toLowerCase().replace(/ /g, '-') === wanted) ?? null;
  // The key makes a link to another filter start the page anew.
  return (
    <TemplatesPageView
      key={group ?? 'all'}
      templates={templates.map((template) => localizeTemplate(template, locale))}
      initialGroup={group}
    />
  );
}
