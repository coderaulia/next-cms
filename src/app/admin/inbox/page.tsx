'use client';

import { AdminShell } from '@/components/AdminShell';
import { Inbox } from '@/components/admin/mail/Inbox';

export default function InboxPage() {
  return (
    <AdminShell title="Email Inbox" description="Our mailbox. Emails stay at the mail provider.">
      {(user) =>
        user.permissions.includes('mail:manage') ? (
          <Inbox user={user} />
        ) : (
          <p className="admin-card">Your role is not allowed to read the mailbox.</p>
        )
      }
    </AdminShell>
  );
}
