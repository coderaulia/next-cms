import { NextResponse } from 'next/server';

import { findApp } from '@/features/apps/apps';
import { getAppSummary } from '@/features/apps/summary';
import { assertAdminPermission } from '@/features/cms/adminAuth';

export async function GET(request: Request, { params }: { params: Promise<{ app: string }> }) {
  const auth = await assertAdminPermission(request, 'apps:view');
  if ('error' in auth) return auth.error;

  const app = findApp((await params).app);
  if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const refresh = new URL(request.url).searchParams.get('refresh') === '1';
  const result = await getAppSummary(app.id, { refresh });
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
