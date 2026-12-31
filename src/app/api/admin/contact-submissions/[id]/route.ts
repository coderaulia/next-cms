import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { deleteContactSubmission, updateContactSubmission } from '@/features/cms/contactSubmissionsStore';
import { startQuietly } from '@/features/sops/access';
import { progress } from '@/features/sops/sop';
import { startForLead } from '@/features/sops/store';
import { validateLeadUpdate, validationFailed } from '@/features/cms/validators';
import { nowIso } from '@/features/cms/storeShared';
import { readJsonWithLimit } from '@/services/requestSecurity';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await assertAdminPermission(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const body = await readJsonWithLimit(request, 16 * 1024);
  if (!body.ok) return body.response;
  const update = validateLeadUpdate(body.value);
  if (!update) {
    // Only the field names: the values can be a phone number or a note.
    validationFailed('/api/admin/contact-submissions/[id]', Object.keys(Object(body.value)));
    return NextResponse.json({ error: 'Check the status, WhatsApp number or note (2000 characters at most).' }, { status: 400 });
  }

  const { id } = await context.params;
  const { contacted, ...changes } = update;
  const submission = await updateContactSubmission(id, {
    ...changes,
    ...(contacted === undefined ? {} : { contactedAt: contacted ? nowIso() : null })
  });
  if (!submission) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  }

  const fields = Object.keys(update);
  try {
    await logAdminAuditEvent(request, {
      action: update.status ? 'contact_submission.update_status' : 'contact_submission.update',
      entityType: 'contact_submission',
      entityId: submission.id,
      userId: session.user.id,
      metadata: {
        ...(update.status ? { status: submission.status, serviceCategory: submission.serviceCategory } : {}),
        ...(update.status && fields.length === 1 ? {} : { fields })
      }
    });
  } catch {
    // swallow audit log failures
  }

  const checklist = update.status === 'won' ? await startQuietly(startForLead(id)) : null;
  return NextResponse.json({ submission, checklist: checklist && { id: checklist.id, title: checklist.title, ...progress(checklist) } });
}

/** For someone who asks us to delete their message. The log keeps that it happened, not whose it was. */
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await assertAdminPermission(request, 'content:delete');
  if ('error' in auth) return auth.error;
  const { id } = await context.params;
  if (!(await deleteContactSubmission(id))) return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  await logAdminAuditEvent(request, {
    action: 'contact_submission.delete',
    entityType: 'contact_submission',
    entityId: id,
    userId: auth.session.user.id,
    metadata: {}
  }).catch(() => undefined);
  return NextResponse.json({ ok: true });
}
