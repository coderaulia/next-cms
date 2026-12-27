'use client';

import { use } from 'react';

import { AdminShell } from '@/components/AdminShell';
import { ChecklistView } from '@/components/admin/sops/ChecklistView';

export default function ChecklistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AdminShell title="Checklist">{(user) => <ChecklistView key={id} id={id} user={user} />}</AdminShell>;
}
