'use client';

import { AdminShell } from '@/components/AdminShell';
import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { ProposalList } from '@/components/admin/proposals/ProposalList';

export default function DocumentsPage() {
  return (
    <AdminShell
      title="Documents"
      description="Proposals for your clients, made from your plans and leads."
      actions={(user) => (
        <div className="flex flex-wrap gap-2">
          <AdminActionButton href="/admin/documents/templates">Templates and terms</AdminActionButton>
          {user.permissions.includes('content:edit') ? <AdminActionButton href="/admin/documents/new" variant="primary">New proposal</AdminActionButton> : null}
        </div>
      )}
    >
      {() => <ProposalList />}
    </AdminShell>
  );
}
