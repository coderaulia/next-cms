import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { deleteContactSubmission, updateContactSubmissionStatus } from '@/features/cms/contactSubmissionsStore';
import { startQuietly } from '@/features/sops/access';
import { progress } from '@/features/sops/sop';
import { startForLead } from '@/features/sops/store';
import { validateContactSubmissionStatus, validationFailed } from '@/features/cms/validators';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await assertAdminPermission(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const body = await request.json().catch(() => null);
  const status = validateContactSubmissionStatus(body?.status);
  if (!status) {
    validationFailed('/api/admin/contact-submissions/[id]', body);
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }

  const { id } = await context.params;
  const submission = await updateContactSubmissionStatus(id, status);
  if (!submission) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  }

  try {
    await logAdminAuditEvent(request, {
      action: 'contact_submission.update_status',
      entityType: 'contact_submission',
      entityId: submission.id,
      userId: session.user.id,
      metadata: {
        status: submission.status,
        serviceCategory: submission.serviceCategory
      }
    });
  } catch {
    // swallow audit log failures
  }

  const checklist = status === 'won' ? await startQuietly(startForLead(id)) : null;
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
