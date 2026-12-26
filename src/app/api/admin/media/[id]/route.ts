import { NextResponse } from 'next/server';

import { assertAdminPermission, assertAdminRequest, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { deleteMediaAsset, getMediaAssetById, updateMediaAsset } from '@/features/cms/contentStore';
import { getMediaUsage } from '@/features/cms/mediaUsage';
import { revalidatePublicCmsCache } from '@/features/cms/publicCache';
import { deleteUploadedMedia } from '@/services/mediaStorage';
import { validateMediaAsset, validationFailed } from '@/features/cms/validators';

type RouteContext = {
  params: Promise<{ id: string }>;
};

const isStored = (asset: { storageProvider: string; storageKey: string | null }) =>
  Boolean(asset.storageKey) && ['local', 'supabase', 'r2'].includes(asset.storageProvider);

export async function GET(request: Request, { params }: RouteContext) {
  const auth = await assertAdminRequest(request);
  if (auth instanceof NextResponse) return auth;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const session = auth;

  const { id } = await params;
  const mediaAsset = await getMediaAssetById(id);
  if (!mediaAsset) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  return NextResponse.json({ mediaAsset });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await assertAdminPermission(request, 'media:edit');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const { id } = await params;
  const existing = await getMediaAssetById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const payload = validateMediaAsset(body);
  if (!payload || payload.id !== id) {
    validationFailed('/api/admin/media/[id]', body);
    return NextResponse.json({ error: 'Invalid media asset payload' }, { status: 400 });
  }

  // The stored file stays with its address, and is never taken from the request: deleting the asset deletes that file.
  const sameFile = payload.url === existing.url;
  const shouldCleanup = !sameFile && isStored(existing);

  const mediaAsset = await updateMediaAsset(id, {
    ...payload,
    storageProvider: sameFile ? existing.storageProvider : 'external-url',
    storageKey: sameFile ? existing.storageKey : null
  });
  if (!mediaAsset) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  if (shouldCleanup) {
    await deleteUploadedMedia(existing.storageKey || '', existing.storageProvider);
  }

  try {
    await logAdminAuditEvent(request, {
      action: 'media.update',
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
  return NextResponse.json({ mediaAsset });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const auth = await assertAdminPermission(request, 'media:edit');
  if ('error' in auth) return auth.error;
  const session = auth.session;

  const { id } = await params;
  const mediaAsset = await getMediaAssetById(id);
  if (!mediaAsset) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  const usage = await getMediaUsage(mediaAsset);
  if (usage.length > 0) {
    return NextResponse.json(
      {
        error: 'This media asset is still used in published or draft content.',
        usage
      },
      { status: 409 }
    );
  }

  const removed = await deleteMediaAsset(id);
  if (!removed) {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  if (isStored(mediaAsset)) {
    try {
      await deleteUploadedMedia(mediaAsset.storageKey ?? '', mediaAsset.storageProvider);
    } catch {
      // keep deletion behavior stable even if file cleanup fails
    }
  }

  try {
    await logAdminAuditEvent(request, {
      action: 'media.delete',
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
  return NextResponse.json({ ok: true });
}
