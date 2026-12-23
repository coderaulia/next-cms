import type { Metadata } from 'next';

import { FlowrazePageView } from '@/components/pages/FlowrazePageView';

const title = 'Flowraze | CRM & Sales Platform for Indonesian Teams';
const description =
  'A CRM that keeps leads, deals, campaigns and follow-ups in one place, with WhatsApp on every lead. Free to try for growing sales teams.';

export const metadata: Metadata = {
  alternates: { canonical: '/flowraze' },
  title,
  description,
  openGraph: { title, description, images: ['/flowraze/deals.png'] },
};

export default function FlowrazePage() {
  return <FlowrazePageView />;
}
