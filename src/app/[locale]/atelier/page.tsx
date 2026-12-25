import { ProductJsonLd } from '@/components/ProductJsonLd';
import { AtelierPageView } from '@/components/pages/AtelierPageView';
import { studioCopy } from '@/content/studio';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, studioCopy, '/atelier', '/atelier/atelier-home.png');
}

export default function AtelierPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={studioCopy}
        name="Vanaila Studio"
        path="/atelier"
        image="/atelier/atelier-home.png"
        category="UtilitiesApplication"
        system="Web browser"
        price={0}
      />
      <AtelierPageView />
    </>
  );
}
