import { GuidesPageView } from '@/components/pages/GuidesPageView';
import { guidesCopy } from '@/content/guides';
import { sharePicture } from '@/features/cms/sharePictures';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, guidesCopy, '/guides', sharePicture('guides', (await params).locale));
}

export default function GuidesPage() {
  return <GuidesPageView />;
}
