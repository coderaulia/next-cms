'use client';

import { use } from 'react';

import { AdminShell } from '@/components/AdminShell';
import { ProposalEditor } from '@/components/admin/proposals/ProposalEditor';

export default function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AdminShell title="Proposal">{(user) => <ProposalEditor key={id} id={id} user={user} />}</AdminShell>;
}
