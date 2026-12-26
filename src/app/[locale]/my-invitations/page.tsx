import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CustomerArea } from '@/components/invitations/CustomerArea';
import { invitationsCopy } from '@/content/invitations';
import { copyFor } from '@/i18n/pageCopy';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { account } = copyFor(invitationsCopy, (await params).locale);
  return { title: `${account.heading} | Vanaila`, robots: { index: false, follow: false }, referrer: 'same-origin' };
}

export default function MyInvitationsPage() {
  return (
    <main className="b-sec pg-my-invitations" data-tone="paper" style={{ paddingTop: 'calc(var(--b-head) + 32px)', minHeight: '85vh', '--iw-stick': '92px' } as React.CSSProperties}>
      <Suspense fallback={null}>
        <CustomerArea />
      </Suspense>
    </main>
  );
}
