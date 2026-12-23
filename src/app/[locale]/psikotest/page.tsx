import { PsikotestPageView } from '@/components/pages/PsikotestPageView';
import { psikotestCopy } from '@/content/psikotest';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, psikotestCopy, '/psikotest', '/psikotest/new-assessment.png');
}

export default function PsikotestPage() {
  return <PsikotestPageView />;
}
