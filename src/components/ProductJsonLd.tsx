import type { PageCopy } from '@/i18n/pageCopy';
import { copyFor } from '@/i18n/pageCopy';
import { getSiteSettings } from '@/features/cms/publicApi';
import { productSchemas } from '@/features/cms/structuredData';

import { SeoJsonLd } from './SeoJsonLd';

type ProductJsonLdProps = Omit<Parameters<typeof productSchemas>[2], 'description'> & {
  params: Promise<{ locale: string }>;
  copy: PageCopy<{ seo: { description: string } }>;
};

/** Tells search engines what a product is, what it runs on and what it costs. */
export async function ProductJsonLd({ params, copy, ...product }: ProductJsonLdProps) {
  const [{ locale }, settings] = await Promise.all([params, getSiteSettings()]);
  return <SeoJsonLd data={productSchemas(settings, locale, { ...product, description: copyFor(copy, locale).seo.description })} />;
}
