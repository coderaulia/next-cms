import { ProductJsonLd } from '@/components/ProductJsonLd';
import { PsikotestPageView } from '@/components/pages/PsikotestPageView';
import { productPrices } from '@/config/offers';
import { psikotestCopy } from '@/content/psikotest';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, psikotestCopy, '/psikotest', '/psikotest/new-assessment.png');
}

export default function PsikotestPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={psikotestCopy}
        name="Psikotest"
        path="/psikotest"
        image="/psikotest/new-assessment.png"
        category="BusinessApplication"
        system="Web browser"
        price={productPrices.psikotestMonthlyMillion}
        monthly
      />
      <PsikotestPageView />
    </>
  );
}
