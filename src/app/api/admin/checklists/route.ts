import { NextResponse } from 'next/server';

import { getContactSubmission } from '@/features/cms/contactSubmissionsStore';
import { readInput, refuse } from '@/features/proposals/access';
import { logSop, openSops } from '@/features/sops/access';
import { startForLead, startSop } from '@/features/sops/store';
import { asString, isObject } from '@/lib/utils';

/** `{ sopId, title, leadId }` starts one SOP. `{ leadId }` starts the project checklist of a won lead. */
export async function POST(request: Request) {
  const auth = await openSops(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request, 4096);
  if ('error' in read) return read.error;
  const input = isObject(read.input) ? read.input : {};
  const sopId = asString(input.sopId);
  const leadId = asString(input.leadId) || null;
  if (!sopId && !leadId) return refuse('Choose an SOP.', 400);

  const lead = leadId ? await getContactSubmission(leadId) : null;
  if (leadId && !lead) return refuse('This lead no longer exists.', 404);
  if (!sopId && lead!.status !== 'won') return refuse('A project checklist starts when the lead is won.', 409);
  const title = asString(input.title).trim().slice(0, 200) || (lead ? lead.company || lead.name : '');
  const checklist = sopId ? await startSop(sopId, title, leadId) : await startForLead(leadId!);
  if (!checklist) return refuse(sopId ? 'This SOP no longer exists.' : 'No SOP is set to start when a lead is won. Choose them under SOPs first.', sopId ? 404 : 409);
  await logSop(request, auth.session.user.id, 'checklist.start', checklist.id);
  return NextResponse.json({ checklist }, { status: 201 });
}
