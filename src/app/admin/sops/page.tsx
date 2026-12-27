'use client';

import { AdminShell } from '@/components/AdminShell';
import { SopsHome } from '@/components/admin/sops/SopsHome';

export default function SopsPage() {
  return (
    <AdminShell title="SOPs" description="How we work, as checklists you can tick.">
      {(user) => <SopsHome user={user} />}
    </AdminShell>
  );
}
