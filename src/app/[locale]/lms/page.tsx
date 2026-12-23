import { LmsPageView } from '@/components/pages/LmsPageView';
import { lmsCopy } from '@/content/lms';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, lmsCopy, '/lms', '/lms/lms-live.jpg');
}

export default function LmsPage() {
  return <LmsPageView />;
}
