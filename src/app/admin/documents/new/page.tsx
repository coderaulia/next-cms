'use client';

import { use } from 'react';

import { AdminShell } from '@/components/AdminShell';
import { NewProposal } from '@/components/admin/proposals/NewProposal';

export default function NewProposalPage({ searchParams }: { searchParams: Promise<{ lead?: string | string[] }> }) {
  const { lead } = use(searchParams);
  return (
    <AdminShell title="New proposal" description="Choose the plan it starts from.">
      {() => <NewProposal leadId={typeof lead === 'string' ? lead : null} />}
    </AdminShell>
  );
}
