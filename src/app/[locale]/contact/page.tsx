import { getTranslations } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';

import { ContactPageView } from '@/components/pages/ContactPageView';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { getPublishedPage, getSiteSettings } from '@/features/cms/publicApi';
import { getAllTemplateMetadata } from '@/components/templates/registry';
import { localizedSeo } from '@/i18n/localizedSeo';

type ContactPageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ interest?: string; template?: string }>;
};

// Values must be categories that validateContactSubmission accepts.
const INTEREST_TO_SERVICE: Record<string, string> = {
  partnership: 'Partnership / Referral',
  template: 'Website Development',
  website: 'Website Development',
  webapp: 'Custom Web App Development',
  mobile: 'Mobile App Development (React Native)',
  landing: 'High-Conversion Landing Page',
  shop: 'Online Shop / E-Commerce',
  email: 'Professional Business Email',
  hris: 'Custom Web App Development',
  'hris-custom': 'Custom Web App Development',
  psikotest: 'Custom Web App Development',
  flowraze: 'Custom Web App Development',
  lms: 'Custom Web App Development',
  vanailachat: 'Custom Web App Development',
  muzikplayer: 'Custom Web App Development',
  atelier: 'Website Development',
  blog: 'Website Development',
  portfolio: 'Website Development',
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [settings, page] = await Promise.all([getSiteSettings(), getPublishedPage('contact')]);
  if (!page) {
    return {
      title: 'Not found'
    };
  }
  const seo = await localizedSeo(page.seo, locale, 'contact');
  return withLanguages(buildMetadata(settings, seo, page.title, seo.metaDescription), settings, seo, locale);
}

export default async function ContactPage({ params: routeParams, searchParams }: ContactPageProps) {
  const { locale } = await routeParams;
  const [page, settings, params, t] = await Promise.all([
    getPublishedPage('contact'),
    getSiteSettings(),
    searchParams,
    getTranslations({ locale, namespace: 'contact' })
  ]);
  if (!page) notFound();
  if (page.seo.slug && page.seo.slug !== 'contact') {
    redirect(`/${page.seo.slug}`);
  }

  const rawInterest = typeof params?.interest === 'string' ? params.interest : null;
  const mappedService =
    rawInterest && Object.hasOwn(INTEREST_TO_SERVICE, rawInterest) ? INTEREST_TO_SERVICE[rawInterest] : null;

  const initialInterest: string | undefined = mappedService ?? undefined;
  let initialOverview: string | undefined;

  if (rawInterest === 'template') {
    // Validate slug against the registry — never embed URL-supplied text directly.
    const rawSlug = typeof params?.template === 'string' ? params.template : null;
    const templateEntry = rawSlug
      ? getAllTemplateMetadata().find((t) => t.slug === rawSlug)
      : null;
    if (templateEntry) {
      initialOverview = t('prefillTemplate', { name: templateEntry.name });
    }
  } else if (rawInterest && Object.hasOwn(INTEREST_TO_SERVICE, rawInterest) && t.has(`prefill.${rawInterest}`)) {
    initialOverview = t(`prefill.${rawInterest}`);
  }

  return (
    <ContactPageView
      page={page}
      settings={settings}
      initialInterest={initialInterest}
      initialOverview={initialOverview}
      interestKey={mappedService && rawInterest ? rawInterest : undefined}
    />
  );
}
