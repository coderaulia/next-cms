import { NextResponse } from 'next/server';

import { readInput, refuse } from '@/features/proposals/access';
import { logSop, openSops } from '@/features/sops/access';
import { maxSops, validateSops } from '@/features/sops/sop';
import { listChecklists, listSops, saveSops } from '@/features/sops/store';

export async function GET(request: Request) {
  const auth = await openSops(request, 'content:read');
  if ('error' in auth) return auth.error;
  const [sops, checklists] = await Promise.all([listSops(), listChecklists()]);
  return NextResponse.json({ sops, checklists });
}

/** One from the editor, or all of them from a file. */
export async function PUT(request: Request) {
  const auth = await openSops(request, 'settings:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request, 1024 * 1024);
  if ('error' in read) return read.error;
  const wanted = validateSops(read.input);
  if (!wanted) return refuse('Nothing was saved: every SOP needs a title and at least one step (“- ”), and may not be too long.', 400);
  const ids = new Set([...(await listSops()), ...wanted].map(({ id }) => id));
  if (ids.size > maxSops) return refuse(`You can keep ${maxSops} SOPs. Delete one first.`, 409);
  await saveSops(wanted);
  await logSop(request, auth.session.user.id, wanted.length > 1 ? 'sop.import' : 'sop.update', wanted[0].id);
  return NextResponse.json({ sops: await listSops() });
}
