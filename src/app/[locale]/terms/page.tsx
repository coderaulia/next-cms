import { LegalPage } from '@/components/pages/LegalPage';
import { termsCopy } from '@/content/legal/terms';
import { pageMetadata } from '@/i18n/pageMetadata';
import { sharePicture } from '@/features/cms/sharePictures';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, termsCopy, '/terms', sharePicture('', (await params).locale));
}

export default async function Page({ params }: PageProps) {
  return <LegalPage copy={termsCopy} locale={(await params).locale} path="/terms" />;
}
