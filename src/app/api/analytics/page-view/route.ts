import { NextResponse } from 'next/server';

import { readTracking } from '@/features/cms/analyticsRequest';
import { trackAnalyticsPageView } from '@/features/cms/analyticsStore';
import { cleanUpDaily } from '@/features/privacy/store';
import { assertRateLimit } from '@/services/requestSecurity';

function entityTypeForPath(path: string) {
  const page = path.replace(/^\/id(?=\/)/, '');
  if (page.startsWith('/blog/')) return 'blog_post';
  if (page.startsWith('/portfolio/')) return 'portfolio_project';
  return 'page';
}

export async function POST(request: Request) {
  const tracked = await readTracking(request);
  if (!tracked) return new NextResponse(null, { status: 204 });
  const tooMany = await assertRateLimit(request, 'analytics-pv', 60, 60_000);
  if (tooMany) return tooMany;

  const { row, view } = tracked;
  await trackAnalyticsPageView({ ...row, id: view, entityType: entityTypeForPath(row.path), entityId: row.path });
  cleanUpDaily();
  return NextResponse.json({ ok: true }, { status: 202 });
}
