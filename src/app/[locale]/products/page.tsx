import { ProductsPageView } from '@/components/pages/ProductsPageView';
import { productsCopy } from '@/content/products';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, productsCopy, '/products', '/flowraze/leads.png');
}

export default function ProductsPage() {
  return <ProductsPageView />;
}
