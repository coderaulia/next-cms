import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';

import { NotFoundPageView } from '@/components/pages/NotFoundPageView';
import { notFoundCopy } from '@/content/notFound';
import { copyFor } from '@/i18n/pageCopy';

export async function generateMetadata(): Promise<Metadata> {
  return copyFor(notFoundCopy, await getLocale()).seo;
}

export default function NotFoundPage() {
  return <NotFoundPageView />;
}
