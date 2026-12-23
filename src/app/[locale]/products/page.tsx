import type { Metadata } from 'next';

import { ProductsPageView } from '@/components/pages/ProductsPageView';

const title = 'Business Software and Free Tools | Vanaila Products';
const description =
  'Compare Psikotest, Vanaila HRIS, Flowraze CRM and Vanaila LMS with prices, plus free tools: Vanaila Studio, VanailaChat and MuzikPlayer.';

export const metadata: Metadata = {
  alternates: { canonical: '/products' },
  title,
  description,
  openGraph: { title, description, images: ['/flowraze/leads.png'] }
};

export default function ProductsPage() {
  return <ProductsPageView />;
}
