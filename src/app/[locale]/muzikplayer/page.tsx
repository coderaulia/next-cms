import type { Metadata } from 'next';

import { MuzikPlayerPageView } from '@/components/pages/MuzikPlayerPageView';

const title = 'MuzikPlayer | Free hi-fi music player for Linux';
const description =
  'Free, open-source Linux audio player for your local FLAC, MP3 and DSD files. Bit-perfect sound through PipeWire, synced lyrics, waveforms and fast search.';

export const metadata: Metadata = {
  alternates: { canonical: '/muzikplayer' },
  title,
  description,
  openGraph: {
    title,
    description,
    images: ['/muzikplayer/muzikplayer-hero.png'],
  },
};

export default function MuzikPlayerPage() {
  return <MuzikPlayerPageView />;
}
