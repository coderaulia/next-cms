import { NextResponse } from 'next/server';

import { readInput, refuse } from '@/features/proposals/access';
import { logSop, openSops } from '@/features/sops/access';
import { changeChecklist, deleteChecklist, getChecklist, tickStep } from '@/features/sops/store';
import { isObject } from '@/lib/utils';

type Context = { params: Promise<{ id: string }> };
const gone = () => refuse('This checklist no longer exists.', 404);

export async function GET(request: Request, { params }: Context) {
  const auth = await openSops(request, 'content:read');
  if ('error' in auth) return auth.error;
  const checklist = await getChecklist((await params).id);
  return checklist ? NextResponse.json({ checklist }) : gone();
}

/** `{ step, done }`, `{ note }` or `{ closed }`. */
export async function PATCH(request: Request, { params }: Context) {
  const auth = await openSops(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request, 32 * 1024);
  if ('error' in read) return read.error;
  const input = isObject(read.input) ? read.input : {};
  const { id } = await params;
  const { user } = auth.session;

  if (typeof input.step === 'string' && typeof input.done === 'boolean') {
    const checklist = await tickStep(id, input.step, input.done, user.displayName || user.email);
    return checklist ? NextResponse.json({ checklist }) : refuse('This step no longer exists.', 404);
  }
  const note = typeof input.note === 'string' && input.note.length <= 5000 ? input.note : undefined;
  const closed = typeof input.closed === 'boolean' ? input.closed : undefined;
  if (note === undefined && closed === undefined) return refuse('Nothing to change, or the note is too long.', 400);
  const checklist = await changeChecklist(id, { note, closed });
  return checklist ? NextResponse.json({ checklist }) : gone();
}

export async function DELETE(request: Request, { params }: Context) {
  const auth = await openSops(request, 'content:delete');
  if ('error' in auth) return auth.error;
  const { id } = await params;
  if (!(await deleteChecklist(id))) return gone();
  await logSop(request, auth.session.user.id, 'checklist.delete', id);
  return NextResponse.json({ ok: true });
}
