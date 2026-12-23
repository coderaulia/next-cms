import type { Metadata } from 'next';

import { VanailaChatPageView } from '@/components/pages/VanailaChatPageView';

const title = 'VanailaChat | Private AI workspace for Ollama and Linux';
const description =
  'Free, open-source AI chat for Linux. Run local models with Ollama or add cloud LLMs, keep projects apart and review AI coding changes before they land.';

export const metadata: Metadata = {
  alternates: { canonical: '/vanailachat' },
  title,
  description,
  openGraph: {
    title,
    description,
    images: ['/vanailachat/hero-mockup.png'],
  },
};

export default function VanailaChatPage() {
  return <VanailaChatPageView />;
}
