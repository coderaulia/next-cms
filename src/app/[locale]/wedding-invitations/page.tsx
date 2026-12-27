import type { Metadata } from 'next';

import { InvitationsPageView } from '@/components/pages/InvitationsPageView';
import { invitationsCopy } from '@/content/invitations';
import { sharePicture } from '@/features/cms/sharePictures';
import { exampleMessages } from '@/features/invitations/example';
import { pageMetadata } from '@/i18n/pageMetadata';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(params, invitationsCopy, '/wedding-invitations', sharePicture('wedding-invitations', (await params).locale));
}

/** The dates in the examples move with the calendar. */
export const revalidate = 3600;

export default async function WeddingInvitationsPage({ params }: Props) {
  return <InvitationsPageView messages={exampleMessages((await params).locale)} />;
}
