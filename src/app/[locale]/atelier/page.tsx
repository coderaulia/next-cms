import { AtelierPageView } from '@/components/pages/AtelierPageView';
import { studioCopy } from '@/content/studio';
import { pageMetadata } from '@/i18n/pageMetadata';

type PageProps = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: PageProps) {
  return pageMetadata(params, studioCopy, '/atelier', '/atelier/atelier-home.png');
}

export default function AtelierPage() {
  return <AtelierPageView />;
}
