'use client';

import { AdminShell } from '@/components/AdminShell';
import { ProposalTemplates } from '@/components/admin/proposals/ProposalTemplates';

export default function ProposalTemplatesPage() {
  return (
    <AdminShell title="Templates and terms" description="What every new proposal starts with.">
      {(user) => <ProposalTemplates user={user} />}
    </AdminShell>
  );
}
