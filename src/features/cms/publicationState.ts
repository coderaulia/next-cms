import type { BlogPost, LandingPage, PortfolioProject, PublicationStatusLabel } from './types';

type ScheduledContent = {
  scheduledPublishAt?: string | null;
  scheduledUnpublishAt?: string | null;
  updatedAt: string;
};

type StatusContent = ScheduledContent & {
  status: 'draft' | 'published';
};

type PublishedFlagContent = ScheduledContent & {
  published: boolean;
};

function toTime(value: string | null | undefined) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

/** What the Status filter of the admin tables offers. Every item is in exactly one group. */
export type StatusFilter = 'all' | 'draft' | 'scheduled' | 'published';

export function readStatusFilter(value: unknown): StatusFilter {
  return value === 'draft' || value === 'scheduled' || value === 'published' ? value : 'all';
}

/**
 * Filters by what visitors see and not by the stored status: something published by its schedule keeps the status
 * `draft`, and something past its end date keeps `published`. `queryBlogPosts` in dbStore.ts has the same rule in SQL.
 */
export function matchesStatusFilter(label: PublicationStatusLabel, filter: StatusFilter) {
  if (filter === 'all') return true;
  if (filter === 'published') return label === 'published' || label === 'scheduled-unpublish';
  if (filter === 'scheduled') return label === 'scheduled';
  return label === 'draft' || label === 'expired';
}

/** The date a post went or goes live, as the posts table shows it. A draft without one has none. */
export function getPostDate(post: Pick<BlogPost, 'publishedAt' | 'scheduledPublishAt'>) {
  return post.publishedAt || post.scheduledPublishAt || null;
}

/** Publishing or unpublishing by hand ends a schedule that would undo it at once. One that is still to come stays. */
export function clearPassedSchedule<T extends ScheduledContent>(item: T, target: 'draft' | 'published', now = Date.now()): T {
  const passed = (value: string | null | undefined) => (toTime(value) ?? Infinity) <= now;
  if (target === 'draft' && passed(item.scheduledPublishAt)) return { ...item, scheduledPublishAt: null };
  if (target === 'published' && passed(item.scheduledUnpublishAt)) return { ...item, scheduledUnpublishAt: null };
  return item;
}

function nowTime(now = Date.now()) {
  return typeof now === 'number' ? now : Date.now();
}

export function isStatusContentLive(item: StatusContent, now = Date.now()) {
  const current = nowTime(now);
  const publishAt = toTime(item.scheduledPublishAt);
  const unpublishAt = toTime(item.scheduledUnpublishAt);
  const publishReady = item.status === 'published' || (publishAt !== null && publishAt <= current);
  const unpublishExpired = unpublishAt !== null && unpublishAt <= current;
  return publishReady && !unpublishExpired;
}

export function isPageLive(page: PublishedFlagContent, now = Date.now()) {
  const current = nowTime(now);
  const publishAt = toTime(page.scheduledPublishAt);
  const unpublishAt = toTime(page.scheduledUnpublishAt);
  const publishReady = page.published || (publishAt !== null && publishAt <= current);
  const unpublishExpired = unpublishAt !== null && unpublishAt <= current;
  return publishReady && !unpublishExpired;
}

export function getStatusPublicationLabel(item: StatusContent, now = Date.now()): PublicationStatusLabel {
  const current = nowTime(now);
  const publishAt = toTime(item.scheduledPublishAt);
  const unpublishAt = toTime(item.scheduledUnpublishAt);

  if (unpublishAt !== null && unpublishAt <= current) {
    return 'expired';
  }
  if (item.status === 'published') {
    if (unpublishAt !== null && unpublishAt > current) {
      return 'scheduled-unpublish';
    }
    return 'published';
  }
  if (publishAt !== null && publishAt > current) {
    return 'scheduled';
  }
  if (publishAt !== null && publishAt <= current) {
    if (unpublishAt !== null && unpublishAt > current) {
      return 'scheduled-unpublish';
    }
    return 'published';
  }
  return 'draft';
}

export function getPagePublicationLabel(page: PublishedFlagContent, now = Date.now()): PublicationStatusLabel {
  const current = nowTime(now);
  const publishAt = toTime(page.scheduledPublishAt);
  const unpublishAt = toTime(page.scheduledUnpublishAt);

  if (unpublishAt !== null && unpublishAt <= current) {
    return 'expired';
  }
  if (page.published) {
    if (unpublishAt !== null && unpublishAt > current) {
      return 'scheduled-unpublish';
    }
    return 'published';
  }
  if (publishAt !== null && publishAt > current) {
    return 'scheduled';
  }
  if (publishAt !== null && publishAt <= current) {
    if (unpublishAt !== null && unpublishAt > current) {
      return 'scheduled-unpublish';
    }
    return 'published';
  }
  return 'draft';
}

export function isBlogPostLive(post: BlogPost, now = Date.now()) {
  return isStatusContentLive(post, now);
}

export function isPortfolioProjectLive(project: PortfolioProject, now = Date.now()) {
  return isStatusContentLive(project, now);
}

export function getBlogPostPublicationLabel(post: BlogPost, now = Date.now()) {
  return getStatusPublicationLabel(post, now);
}

export function getPortfolioProjectPublicationLabel(project: PortfolioProject, now = Date.now()) {
  return getStatusPublicationLabel(project, now);
}

export function getLandingPagePublicationLabel(page: LandingPage, now = Date.now()) {
  return getPagePublicationLabel(page, now);
}
