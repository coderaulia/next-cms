import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { hasAdminPermission } from '@/features/cms/adminPermissions';
import { getContentRevision, restoreContentRevision } from '@/features/cms/contentRevisions';
import { revalidatePublicCmsCache } from '@/features/cms/publicCache';
import type { CmsRevisionEntityType } from '@/features/cms/types';

type RouteContext = {
  params: Promise<{ id: string }>;
};

function requiredPermission(entityType: CmsRevisionEntityType) {
  return entityType === 'site_settings' || entityType === 'full_site' ? 'settings:edit' : 'content:edit';
}

export async function POST(request: Request, { params }: RouteContext) {
  // An old version can put a page online or take it offline.
  const auth = await assertAdminPermission(request, 'content:publish');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const { id } = await params;
  const revision = await getContentRevision(id);
  if (!revision) {
    return NextResponse.json({ error: 'Revision not found.' }, { status: 404 });
  }

  if (!hasAdminPermission(session.user.role, requiredPermission(revision.entityType))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const restored = await restoreContentRevision(id, {
    userId: session.user.id,
    userDisplayName: session?.user.displayName ?? null
  });

  if (!restored) {
    return NextResponse.json({ error: 'Revision not found.' }, { status: 404 });
  }

  try {
    await logAdminAuditEvent(request, {
      action: 'content.restore',
      entityType: restored.entityType,
      entityId: restored.entityId,
      userId: session.user.id,
      metadata: {
        revisionId: id,
        restoredEntityType: restored.entityType
      }
    });
  } catch {
    // swallow audit log failures
  }

  revalidatePublicCmsCache();
  return NextResponse.json(restored);
}
