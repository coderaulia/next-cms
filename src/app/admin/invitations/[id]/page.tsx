'use client';

import { useParams, useRouter } from 'next/navigation';

import { AdminShell } from '@/components/AdminShell';
import { AdminTools } from '@/components/invitations/AdminTools';
import { Workspace } from '@/components/invitations/Workspace';

export default function InvitationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  return (
    <AdminShell title="Invitation" description="The same editor the customer uses, with the publishing tools on top.">
      {() => (
      <Workspace id={id} onBack={() => router.push('/admin/invitations')} admin={(tools) => <AdminTools {...tools} />} />
      )}
    </AdminShell>
  );
}
