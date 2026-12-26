import { NextResponse } from 'next/server';

import { assertAdminPermission, assertAdminRequest, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { createMediaAsset, getMediaAssets } from '@/features/cms/contentStore';
import { revalidatePublicCmsCache } from '@/features/cms/publicCache';
import { validateMediaAsset, validationFailed } from '@/features/cms/validators';

export async function GET(request: Request) {
  const auth = await assertAdminRequest(request);
  if (auth instanceof NextResponse) return auth;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const session = auth;

  const mediaAssets = await getMediaAssets();
  return NextResponse.json({ mediaAssets });
}

export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'media:edit');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const body = await request.json().catch(() => null);
  const payload = validateMediaAsset(body);
  if (!payload) {
    validationFailed('/api/admin/media', body);
    return NextResponse.json({ error: 'Invalid media asset payload' }, { status: 400 });
  }

  // Only the upload may say which stored file belongs to an asset: deleting the asset deletes that file.
  const mediaAsset = await createMediaAsset({ ...payload, storageProvider: 'external-url', storageKey: null });

  try {
    await logAdminAuditEvent(request, {
      action: 'media.create',
      entityType: 'media_asset',
      entityId: mediaAsset.id,
      userId: session.user.id,
      metadata: {
        title: mediaAsset.title,
        url: mediaAsset.url,
        mimeType: mediaAsset.mimeType
      }
    });
  } catch {
    // swallow audit log failures
  }

  revalidatePublicCmsCache();
  return NextResponse.json({ mediaAsset }, { status: 201 });
}
