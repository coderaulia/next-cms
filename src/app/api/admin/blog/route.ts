import { NextResponse } from 'next/server';

import { assertAdminPermission, getAdminSession, logAdminAuditEvent } from '@/features/cms/adminAuth';
import { draftOnly, hasAdminPermission } from '@/features/cms/adminPermissions';
import { createBlogPost, queryBlogPosts } from '@/features/cms/contentStore';
import { revalidateBlogCache } from '@/features/cms/publicCache';
import { getViewCountsForPaths } from '@/features/cms/analyticsStore';
import { readStatusFilter } from '@/features/cms/publicationState';
import { captureContentRevision } from '@/features/cms/contentRevisions';
import type { BlogPost } from '@/features/cms/types';

export async function GET(request: Request) {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const includeDrafts = searchParams.get('includeDrafts') === '1';
  const q = searchParams.get('q') ?? undefined;
  const status = readStatusFilter(searchParams.get('status'));
  const category = searchParams.get('category') ?? undefined;
  const dateSort = (searchParams.get('dateSort') ?? 'newest') as 'newest' | 'oldest';
  const page = Number(searchParams.get('page') ?? '1');
  const pageSize = Number(searchParams.get('pageSize') ?? '10');

  const payload = await queryBlogPosts({
    includeDrafts,
    q,
    status,
    category,
    dateSort,
    page,
    pageSize
  });

  const paths = payload.posts.filter((p) => p.seo.slug).map((p) => `/blog/${p.seo.slug}`);
  const countsMap = await getViewCountsForPaths(paths).catch(() => new Map<string, number>());
  const viewCounts = Object.fromEntries(countsMap);

  return NextResponse.json({ ...payload, viewCounts });
}

export async function POST(request: Request) {
  const auth = await assertAdminPermission(request, 'content:edit');
  if ('error' in auth) return auth.error;

  const session = auth.session;

  const payload = (await request.json().catch(() => null)) as Partial<BlogPost> | null;
  const post = await createBlogPost({
    ...payload,
    ...(hasAdminPermission(session.user.role, 'content:publish') ? {} : draftOnly)
  });

  try {
    if ((request.headers.get('x-cms-save-mode') ?? 'manual').trim().toLowerCase() !== 'autosave') {
      await captureContentRevision({
        entityType: 'blog_post',
        entityId: post.id,
        label: 'Created post',
        payload: post,
        userId: session.user.id,
        userDisplayName: session.user.displayName ?? null
      });
    }

    await logAdminAuditEvent(request, {
      action: 'blog.create',
      entityType: 'blog_post',
      entityId: post.id,
      userId: session.user.id,
      metadata: {
        title: post.title,
        slug: post.seo.slug,
        status: post.status
      }
    });
  } catch {
    // swallow audit log failures
  }

  revalidateBlogCache();
  return NextResponse.json({ post }, { status: 201 });
}
