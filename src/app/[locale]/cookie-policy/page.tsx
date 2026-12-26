import { LegalPage } from '@/components/pages/LegalPage';
import { cookiePolicyCopy } from '@/content/legal/cookies';
import { pageMetadata } from '@/i18n/pageMetadata';
import { sharePicture } from '@/features/cms/sharePictures';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, cookiePolicyCopy, '/cookie-policy', sharePicture('', (await params).locale));
}

export default async function Page({ params }: PageProps) {
  return <LegalPage copy={cookiePolicyCopy} locale={(await params).locale} path="/cookie-policy" />;
}
