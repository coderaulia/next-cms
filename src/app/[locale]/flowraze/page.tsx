import { ProductJsonLd } from '@/components/ProductJsonLd';
import { FlowrazePageView } from '@/components/pages/FlowrazePageView';
import { flowrazeCopy } from '@/content/flowraze';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, flowrazeCopy, '/flowraze', '/flowraze/deals.png');
}

export default function FlowrazePage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={flowrazeCopy}
        name="Flowraze"
        path="/flowraze"
        image="/flowraze/deals.png"
        category="BusinessApplication"
        system="Web browser"
      />
      <FlowrazePageView />
    </>
  );
}
