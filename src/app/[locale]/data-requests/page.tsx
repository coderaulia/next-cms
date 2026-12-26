import { LegalPage } from '@/components/pages/LegalPage';
import { dataRequestsCopy } from '@/content/legal/dataRequests';
import { pageMetadata } from '@/i18n/pageMetadata';
import { sharePicture } from '@/features/cms/sharePictures';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, dataRequestsCopy, '/data-requests', sharePicture('', (await params).locale));
}

export default async function Page({ params }: PageProps) {
  return <LegalPage copy={dataRequestsCopy} locale={(await params).locale} path="/data-requests" />;
}
