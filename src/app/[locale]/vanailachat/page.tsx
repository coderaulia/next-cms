import { ProductJsonLd } from '@/components/ProductJsonLd';
import { VanailaChatPageView } from '@/components/pages/VanailaChatPageView';
import { vanailaChatCopy } from '@/content/vanailachat';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, vanailaChatCopy, '/vanailachat', '/vanailachat/hero-mockup.png');
}

export default function VanailaChatPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={vanailaChatCopy}
        name="VanailaChat"
        path="/vanailachat"
        image="/vanailachat/hero-mockup.png"
        category="UtilitiesApplication"
        system="Linux"
        price={0}
      />
      <VanailaChatPageView />
    </>
  );
}
