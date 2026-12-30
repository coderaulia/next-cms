import { describe, expect, it } from 'vitest';

import { buildScheduledItems } from '@/features/cms/dashboardSummary';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { clearPassedSchedule, getStatusPublicationLabel, matchesStatusFilter } from '@/features/cms/publicationState';
import { comparePostsByDate, compareProjects } from '@/features/cms/storeShared';
import type { BlogPost } from '@/features/cms/types';

const past = '2020-01-01T00:00:00.000Z';
const future = '2999-01-01T00:00:00.000Z';
const post = (id: string, fields: Partial<BlogPost>): BlogPost => ({
  ...getDefaultContent().blogPosts[0], id, status: 'draft', publishedAt: null, scheduledPublishAt: null, scheduledUnpublishAt: null, updatedAt: '2026-01-01T00:00:00.000Z', ...fields
});

describe('the status filter of the admin tables', () => {
  it('goes by what visitors see, and puts everything in one group', () => {
    const cases: [Partial<BlogPost>, string][] = [
      [{ status: 'published' }, 'published'],
      [{ scheduledPublishAt: past }, 'published'],
      [{ status: 'published', scheduledUnpublishAt: future }, 'published'],
      [{ scheduledPublishAt: future }, 'scheduled'],
      [{}, 'draft'],
      [{ status: 'published', scheduledUnpublishAt: past }, 'draft']
    ];
    for (const [fields, group] of cases) {
      const label = getStatusPublicationLabel(post('a', fields));
      expect((['draft', 'scheduled', 'published'] as const).filter((filter) => matchesStatusFilter(label, filter))).toEqual([group]);
      expect(matchesStatusFilter(label, 'all')).toBe(true);
    }
  });

  it('sorts posts by the date in the table, not by the last change', () => {
    const posts = [
      post('june', { status: 'published', publishedAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-12-30T00:00:00.000Z' }),
      post('december', { scheduledPublishAt: '2026-12-20T00:00:00+00:00' }),
      post('july', { status: 'published', publishedAt: '2026-07-01T00:00:00.000Z' })
    ];
    expect([...posts].sort(comparePostsByDate('newest')).map(({ id }) => id)).toEqual(['december', 'july', 'june']);
    expect([...posts].sort(comparePostsByDate('oldest')).map(({ id }) => id)).toEqual(['june', 'july', 'december']);
  });

  it('sorts projects by date only when asked', () => {
    const base = getDefaultContent().portfolioProjects[0];
    const projects = [
      { ...base, id: 'new', featured: false, sortOrder: 2, updatedAt: '2026-12-01T00:00:00.000Z' },
      { ...base, id: 'old', featured: true, sortOrder: 1, updatedAt: '2026-01-01T00:00:00.000Z' }
    ];
    expect([...projects].sort(compareProjects()).map(({ id }) => id)).toEqual(['old', 'new']);
    expect([...projects].sort(compareProjects('newest')).map(({ id }) => id)).toEqual(['new', 'old']);
  });

  it('takes a post down that its schedule had published, and keeps a schedule that is still to come', () => {
    expect(clearPassedSchedule(post('a', { scheduledPublishAt: past }), 'draft').scheduledPublishAt).toBeNull();
    expect(clearPassedSchedule(post('a', { scheduledPublishAt: future }), 'draft').scheduledPublishAt).toBe(future);
    expect(clearPassedSchedule(post('a', { scheduledUnpublishAt: past }), 'published').scheduledUnpublishAt).toBeNull();
  });

  it('shows only what is still to come in the queue of the dashboard', () => {
    const queue = buildScheduledItems([], [post('live', { scheduledPublishAt: past }), post('later', { scheduledPublishAt: future }), post('ends', { scheduledPublishAt: past, scheduledUnpublishAt: '2998-01-01T00:00:00.000Z' })], []);
    expect(queue.map(({ id }) => id)).toEqual(['ends', 'later']);
  });
});
