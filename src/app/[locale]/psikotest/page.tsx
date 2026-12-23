import type { Metadata } from 'next';

import { PsikotestPageView } from '@/components/pages/PsikotestPageView';

const title = 'Psikotest | Psychometric Hiring & Talent Assessment';
const description =
  'Send DISC, IQ and Kraepelin tests in one link, score them automatically and see every candidate on one ATS hiring board. From IDR 99k a month.';

export const metadata: Metadata = {
  alternates: { canonical: '/psikotest' },
  title,
  description,
  openGraph: { title, description, images: ['/psikotest/new-assessment.png'] },
};

export default function PsikotestPage() {
  return <PsikotestPageView />;
}
