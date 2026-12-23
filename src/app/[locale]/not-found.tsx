import type { Metadata } from 'next';

import { NotFoundPageView } from '@/components/pages/NotFoundPageView';

export const metadata: Metadata = {
  title: 'Page not found | Vanaila',
  description: 'This page does not exist. Find the right Vanaila product or service, or ask us on WhatsApp.'
};

export default function NotFoundPage() {
  return <NotFoundPageView />;
}
