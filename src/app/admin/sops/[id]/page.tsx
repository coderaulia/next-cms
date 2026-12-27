'use client';

import { use } from 'react';

import { AdminShell } from '@/components/AdminShell';
import { SopEditor } from '@/components/admin/sops/SopEditor';

export default function SopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AdminShell title="SOP">{(user) => <SopEditor key={id} id={id} user={user} />}</AdminShell>;
}
