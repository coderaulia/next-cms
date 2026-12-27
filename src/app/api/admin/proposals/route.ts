import { NextResponse } from 'next/server';

import { getContactSubmission } from '@/features/cms/contactSubmissionsStore';
import { getPageById } from '@/features/cms/contentStore';
import { logProposal, openProposals, readInput, refuse } from '@/features/proposals/access';
import { buildProposal } from '@/features/proposals/build';
import { createProposal, getProposalSettings, listProposals } from '@/features/proposals/store';
import { validateNewProposal } from '@/features/proposals/validators';

export async function GET(request: Request) {
  const auth = await openProposals(request, 'content:read');
  if ('error' in auth) return auth.error;
  return NextResponse.json({ proposals: await listProposals() });
}

export async function POST(request: Request) {
  const auth = await openProposals(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request);
  if ('error' in read) return read.error;
  const wanted = validateNewProposal(read.input);
  if (!wanted) return refuse('Choose a service, a plan and a language.', 400);

  const { leadId, service, plan, locale } = wanted;
  const [page, lead, settings] = await Promise.all([getPageById(service), leadId ? getContactSubmission(leadId) : null, getProposalSettings()]);
  if (leadId && !lead) return refuse('This lead no longer exists.', 404);
  // The day in Bogor, whatever clock the server has.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
  const data = page && buildProposal({ page: { ...page, id: service }, plan, locale, lead, settings, today });
  if (!data) return refuse('This plan is no longer on the service page.', 409);

  const proposal = await createProposal({ leadId, service, plan, locale, data });
  await logProposal(request, auth.session.user.id, 'create', proposal.id, { refNo: proposal.refNo, service });
  return NextResponse.json({ proposal }, { status: 201 });
}
