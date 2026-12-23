import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { captureContentRevision } from '@/features/cms/contentRevisions';
import { getPages, getSettings, updateSettings, upsertPage } from '@/features/cms/contentStore';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { revalidatePublicCmsCache } from '@/features/cms/publicCache';
import { backupSiteCopy, planSiteCopy, readSiteCopyBackup, siteCopyFingerprint } from '@/features/cms/siteCopy';
import { readJsonWithLimit } from '@/services/requestSecurity';

const MAX_BODY_BYTES = 4 * 1024 * 1024;

async function readLive() {
  const [pages, settings] = await Promise.all([getPages(), getSettings()]);
  return { settings, copy: { pages, navigation: settings.navigation } };
}

const shipped = () => {
  const { pages, settings } = getDefaultContent();
  return { pages, navigation: settings.navigation };
};

/** What would change, and the current texts as a backup. Writes nothing. */
export async function GET(request: Request) {
  const auth = await assertAdminPermission(request, 'data:manage');
  if ('error' in auth) return auth.error;

  const { copy } = await readLive();
  return NextResponse.json(
    { changes: planSiteCopy(copy, shipped()).changes, fingerprint: siteCopyFingerprint(copy), backup: backupSiteCopy(copy) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

/** { action: 'apply', fingerprint, keys } writes the chosen changes; { action: 'restore', backup } puts a backup back. */
export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'data:manage');
  if ('error' in auth) return auth.error;
  const { user } = auth.session;

  const read = await readJsonWithLimit(request, MAX_BODY_BYTES);
  if (!read.ok) return read.response;
  const body = read.value as { action?: unknown; fingerprint?: unknown; keys?: unknown; backup?: unknown } | null;
  const restoring = body?.action === 'restore';
  if (!restoring && (body?.action !== 'apply' || !Array.isArray(body.keys))) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const { settings, copy } = await readLive();
  if (!restoring && body?.fingerprint !== siteCopyFingerprint(copy)) {
    return NextResponse.json({ error: 'The site was edited after this preview. Check again first.' }, { status: 409 });
  }
  const source = restoring ? readSiteCopyBackup(body?.backup, settings) : shipped();
  if (!source) return NextResponse.json({ error: 'This is not a valid text backup.' }, { status: 400 });

  const plan = planSiteCopy(copy, source);
  const chosen = new Set<unknown>(restoring ? plan.changes.map((change) => change.key) : (body?.keys as unknown[]));
  const pages = plan.pages.filter((page) => chosen.has(page.id));
  const navigation = chosen.has('navigation') ? plan.navigation : null;

  const revision = { userId: user.id, userDisplayName: user.displayName };
  const after = restoring ? 'Texts restored from a backup' : 'Texts updated to the latest version';
  for (const page of pages) {
    const before = copy.pages[page.id];
    // Kept in the page's own history. A missing history table must not stop the update: the backup file has it all.
    await captureContentRevision({ ...revision, entityType: 'page', entityId: page.id, label: 'Before the text update', payload: before }).catch(() => null);
    const saved = await upsertPage({ ...page, updatedAt: new Date().toISOString() });
    await captureContentRevision({ ...revision, entityType: 'page', entityId: page.id, label: after, payload: saved }).catch(() => null);
  }
  if (navigation) {
    const saved = await updateSettings({ ...settings, navigation });
    await captureContentRevision({ ...revision, entityType: 'site_settings', entityId: 'default', label: after, payload: saved }).catch(() => null);
  }

  const updated = [...pages.map((page) => page.id), ...(navigation ? ['navigation'] : [])];
  await logAdminAuditEvent(request, {
    action: restoring ? 'content.copy_restore' : 'content.copy_update',
    entityType: 'site_copy',
    entityId: null,
    userId: user.id,
    metadata: { updated }
  }).catch(() => undefined);

  revalidatePublicCmsCache();
  return NextResponse.json({ updated });
}
