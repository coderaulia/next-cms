import type { Metadata } from 'next';

import { copyFor, type PageCopy } from './pageCopy';

type Seo = { title: string; description: string };

/** Search tags of a product page: its own address per language, each pointing to the other. */
export async function pageMetadata(
  params: Promise<{ locale: string }>,
  copy: PageCopy<{ seo: Seo }>,
  path: string,
  image: string
): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = copyFor(copy, locale).seo;
  const languages = { en: path, id: `/id${path}`, 'x-default': path };
  return {
    title,
    description,
    alternates: { canonical: locale === 'id' ? languages.id : languages.en, languages },
    openGraph: { title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] }
  };
}
