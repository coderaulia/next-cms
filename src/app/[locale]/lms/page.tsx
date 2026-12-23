import type { Metadata } from 'next';

import { LmsPageView } from '@/components/pages/LmsPageView';

const title = 'Vanaila LMS | Online Learning and Academy Platform';
const description =
  'Run online courses with video lessons, quizzes and certificates on your own learning platform. Live at briliamind.asia, from IDR 5 million, lifetime.';

export const metadata: Metadata = {
  alternates: { canonical: '/lms' },
  title,
  description,
  openGraph: { title, description, images: ['/lms/lms-live.jpg'] }
};

export default function LmsPage() {
  return <LmsPageView />;
}
