import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { readJsonWithLimit } from '@/services/requestSecurity';

/** The file is made in the browser; this only notes who took how many leads. */
export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'content:read');
  if ('error' in auth) return auth.error;
  const body = await readJsonWithLimit(request, 1024);
  if (!body.ok) return body.response;
  const count = (body.value as { count?: unknown } | null)?.count;
  if (typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > 1_000_000) {
    return NextResponse.json({ error: 'Invalid count.' }, { status: 400 });
  }
  await logAdminAuditEvent(request, {
    action: 'contact_submission.export',
    entityType: 'contact_submission',
    userId: auth.session.user.id,
    metadata: { count }
  }).catch(() => undefined);
  return NextResponse.json({ ok: true });
}
