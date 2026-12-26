import { LegalPage } from '@/components/pages/LegalPage';
import { privacyCopy } from '@/content/legal/privacy';
import { pageMetadata } from '@/i18n/pageMetadata';
import { sharePicture } from '@/features/cms/sharePictures';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, privacyCopy, '/privacy-policy', sharePicture('', (await params).locale));
}

export default async function Page({ params }: PageProps) {
  return <LegalPage copy={privacyCopy} locale={(await params).locale} path="/privacy-policy" />;
}
