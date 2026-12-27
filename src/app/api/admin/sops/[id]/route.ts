import { NextResponse } from 'next/server';

import { refuse } from '@/features/proposals/access';
import { logSop, openSops } from '@/features/sops/access';
import { deleteSop } from '@/features/sops/store';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await openSops(request, 'settings:edit');
  if ('error' in auth) return auth.error;
  const { id } = await params;
  if (!(await deleteSop(id))) return refuse('This SOP no longer exists.', 404);
  await logSop(request, auth.session.user.id, 'sop.delete', id);
  return NextResponse.json({ ok: true });
}
