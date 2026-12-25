import { ProductJsonLd } from '@/components/ProductJsonLd';
import { LmsPageView } from '@/components/pages/LmsPageView';
import { productPrices } from '@/config/offers';
import { lmsCopy } from '@/content/lms';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, lmsCopy, '/lms', '/lms/lms-live.jpg');
}

export default function LmsPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={lmsCopy}
        name="Vanaila LMS"
        path="/lms"
        image="/lms/lms-live.jpg"
        category="EducationalApplication"
        system="Web browser"
        price={productPrices.lmsLifetimeMillion}
      />
      <LmsPageView />
    </>
  );
}
