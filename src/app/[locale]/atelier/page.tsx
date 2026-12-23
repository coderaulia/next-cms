import type { Metadata } from 'next';

import { AtelierPageView } from '@/components/pages/AtelierPageView';

const title = 'Vanaila Studio | Free PDF, CV and document tools online';
const description =
  'Vanaila Studio puts document, CV, PDF, image, OCR and social post tools in one browser tab. Free to use, nothing to install, no account needed to begin.';

export const metadata: Metadata = {
  alternates: { canonical: '/atelier' },
  title,
  description,
  openGraph: {
    title,
    description,
    images: ['/atelier/atelier-home.png'],
  },
};

export default function AtelierPage() {
  return <AtelierPageView />;
}
