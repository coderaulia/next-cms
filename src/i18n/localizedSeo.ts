import { getTranslations } from 'next-intl/server';

import type { SeoFields } from '@/features/cms/types';

/** The CMS holds English search texts; other languages take theirs from messages/<locale>.json. */
export async function localizedSeo(
  seo: SeoFields,
  locale: string,
  namespace: 'home' | 'about' | 'service' | 'contact'
): Promise<SeoFields> {
  if (locale === 'en') return seo;
  const t = await getTranslations({ locale, namespace });
  return { ...seo, metaTitle: t('metaTitle'), metaDescription: t('metaDescription') };
}
