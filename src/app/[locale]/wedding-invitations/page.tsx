import type { Metadata } from 'next';

import { InvitationsPageView } from '@/components/pages/InvitationsPageView';
import { invitationsCopy } from '@/content/invitations';
import { sharePicture } from '@/features/cms/sharePictures';
import { pageMetadata } from '@/i18n/pageMetadata';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(params, invitationsCopy, '/wedding-invitations', sharePicture('wedding-invitations', (await params).locale));
}

export default function WeddingInvitationsPage() {
  return <InvitationsPageView />;
}
