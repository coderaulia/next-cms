import type { Metadata } from 'next';

import { ProductHrisPageView } from '@/components/pages/ProductHrisPageView';

const title = 'Vanaila HRIS | KPI, Reviews and HR Letters in One Record';
const description =
  'Human Resource Information System for Indonesian teams: KPIs, skill assessments, probation and HR letters in one record. From IDR 5 million, lifetime.';

export const metadata: Metadata = {
  alternates: { canonical: '/hris' },
  title,
  description,
  openGraph: { title, description, images: ['/hris/hris-documents.jpeg'] }
};

export default function HrisPage() {
  return <ProductHrisPageView />;
}
