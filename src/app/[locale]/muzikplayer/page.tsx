import { ProductJsonLd } from '@/components/ProductJsonLd';
import { MuzikPlayerPageView } from '@/components/pages/MuzikPlayerPageView';
import { muzikPlayerCopy } from '@/content/muzikplayer';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, muzikPlayerCopy, '/muzikplayer', '/muzikplayer/muzikplayer-hero.png');
}

export default function MuzikPlayerPage({ params }: PageProps) {
  return (
    <>
      <ProductJsonLd
        params={params}
        copy={muzikPlayerCopy}
        name="MuzikPlayer"
        path="/muzikplayer"
        image="/muzikplayer/muzikplayer-hero.png"
        category="MultimediaApplication"
        system="Linux"
        price={0}
      />
      <MuzikPlayerPageView />
    </>
  );
}
