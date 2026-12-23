import { ProductHrisPageView } from '@/components/pages/ProductHrisPageView';
import { hrisCopy } from '@/content/hris';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, hrisCopy, '/hris', '/hris/hris-documents.jpeg');
}

export default function HrisPage() {
  return <ProductHrisPageView />;
}
