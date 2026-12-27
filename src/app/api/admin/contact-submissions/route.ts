import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { createContactSubmission, listContactSubmissions } from '@/features/cms/contactSubmissionsStore';
import { validateManualLead } from '@/features/cms/validators';
import { leadDetails } from '@/features/privacy/store';
import { proposalsByLead } from '@/features/proposals/store';
import { checklistsByLead } from '@/features/sops/store';
import { readJsonWithLimit } from '@/services/requestSecurity';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const result = await assertAdminPermission(request, 'content:read');
  if ('error' in result) return result.error;

  const [list, leads, proposals, checklists] = await Promise.all([
    listContactSubmissions(),
    leadDetails('contact').catch(() => null),
    proposalsByLead().catch(() => null),
    checklistsByLead().catch(() => null)
  ]);
  const submissions = list.map((submission) => ({
    ...submission,
    lead: leads?.get(submission.id) ?? null,
    proposals: proposals?.get(submission.id) ?? [],
    checklists: checklists?.get(submission.id) ?? []
  }));
  return NextResponse.json({ submissions });
}

/** A lead from WhatsApp or a call. Nobody asked them about offers, so nothing is saved about that. */
export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const body = await readJsonWithLimit(request, 16 * 1024);
  if (!body.ok) return body.response;
  const lead = validateManualLead(body.value);
  if (!lead) return NextResponse.json({ error: 'Fill in a name, a service, and a valid WhatsApp number or email.' }, { status: 400 });
  const submission = await createContactSubmission(lead);
  await logAdminAuditEvent(request, {
    action: 'contact_submission.create',
    entityType: 'contact_submission',
    entityId: submission.id,
    userId: auth.session.user.id,
    metadata: { serviceCategory: submission.serviceCategory }
  }).catch(() => undefined);
  return NextResponse.json({ submission }, { status: 201 });
}
