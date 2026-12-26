import { LegalPage } from '@/components/pages/LegalPage';
import { dataCollectionCopy } from '@/content/legal/dataCollection';
import { pageMetadata } from '@/i18n/pageMetadata';
import { sharePicture } from '@/features/cms/sharePictures';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, dataCollectionCopy, '/data-collection', sharePicture('', (await params).locale));
}

export default async function Page({ params }: PageProps) {
  return <LegalPage copy={dataCollectionCopy} locale={(await params).locale} path="/data-collection" />;
}
