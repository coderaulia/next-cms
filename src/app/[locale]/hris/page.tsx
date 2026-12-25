import { ProductJsonLd } from '@/components/ProductJsonLd';
import { ProductHrisPageView } from '@/components/pages/ProductHrisPageView';
import { productPrices } from '@/config/offers';
import { hrisCopy } from '@/content/hris';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, hrisCopy, '/hris', '/hris/hris-documents.jpeg');
}

export default function HrisPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={hrisCopy}
        name="Vanaila HRIS"
        path="/hris"
        image="/hris/hris-documents.jpeg"
        category="BusinessApplication"
        system="Web browser"
        price={productPrices.hrisLifetimeMillion}
      />
      <ProductHrisPageView />
    </>
  );
}
