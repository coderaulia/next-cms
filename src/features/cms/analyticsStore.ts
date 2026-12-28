import { randomUUID } from 'node:crypto';

import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { analyticsEventsTable } from '@/db/schema';
import { countChoices, ensurePrivacyTables } from '@/features/privacy/store';
import { env } from '@/services/env';

import { isLead, sourceOf } from './analyticsSources';
import { nowIso } from './storeShared';

const MAX_ANALYTICS_SUMMARY_ROWS = 20_000;

/** Extra facts about a visit. Empty ones are left out. */
export type AnalyticsDetails = {
  /** utm_content and utm_term */
  content?: string;
  term?: string;
  /** Click on an ad, as "gclid=…"; only for visitors who allow marketing */
  click?: string;
  language?: string;
  timezone?: string;
  screen?: string;
  country?: 'ID' | 'other';
  seconds?: number;
  scroll?: number;
};

export type AnalyticsPageViewInput = {
  id?: string;
  path: string;
  entityType: string;
  entityId?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  visitorId: string;
  sessionId: string;
  userAgent?: string | null;
  deviceType?: string | null;
  browser?: string | null;
  os?: string | null;
  isInternal?: boolean;
  details?: AnalyticsDetails;
};

export type AnalyticsEventInput = {
  path: string;
  eventType: 'cta_click' | 'contact_submit';
  label?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  visitorId: string;
  sessionId: string;
  userAgent?: string | null;
  deviceType?: string | null;
  browser?: string | null;
  os?: string | null;
  isInternal?: boolean;
  details?: AnalyticsDetails;
};

export type AnalyticsSummary = {
  available: boolean;
  days: number;
  excludeInternal: boolean;
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    leads: number;
    ctaClicks: number;
    contactLeads: number;
    internalViews: number;
  };
  insights: {
    conversionRate: number;
    avgPagesPerSession: number;
    /** Middle value of the seconds a page was in view, or null when nothing is known yet */
    secondsOnPage: number | null;
  };
  /** Answers to the cookie question */
  choices: { all: number; some: number; none: number };
  countries: Array<{ label: string; count: number }>;
  timezones: Array<{ label: string; count: number }>;
  languages: Array<{ label: string; count: number }>;
  topPaths: Array<{ path: string; entityType: string; entityId: string | null; views: number; visitors: number; seconds: number | null; scroll: number | null }>;
  topConversions: Array<{ eventType: string; label: string; path: string; count: number }>;
  referrers: Array<{ referrer: string; views: number }>;
  campaigns: Array<{ label: string; views: number }>;
  devices: Array<{ deviceType: string; count: number }>;
  browsers: Array<{ browser: string; count: number }>;
  daily: Array<{ date: string; views: number; visitors: number }>;
};

export function parseUserAgent(ua: string): { deviceType: string; browser: string; os: string } {
  const s = ua.toLowerCase();
  const isTablet = /tablet|ipad/.test(s);
  const isMobile = !isTablet && /mobile|android|iphone/.test(s);
  const deviceType = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop';

  let browser = 'Other';
  if (/edg\//.test(s)) browser = 'Edge';
  else if (/opr\/|opera/.test(s)) browser = 'Opera';
  else if (/chrome\//.test(s)) browser = 'Chrome';
  else if (/firefox\//.test(s)) browser = 'Firefox';
  else if (/safari\//.test(s)) browser = 'Safari';

  let os = 'Other';
  if (/windows/.test(s)) os = 'Windows';
  else if (/iphone|ipad/.test(s)) os = 'iOS';
  else if (/android/.test(s)) os = 'Android';
  else if (/mac os x|macintosh/.test(s)) os = 'macOS';
  else if (/linux/.test(s)) os = 'Linux';

  return { deviceType, browser, os };
}

function emptySummary(days: number, excludeInternal: boolean): AnalyticsSummary {
  return {
    available: false,
    days,
    excludeInternal,
    totals: { pageViews: 0, uniqueVisitors: 0, leads: 0, ctaClicks: 0, contactLeads: 0, internalViews: 0 },
    insights: { conversionRate: 0, avgPagesPerSession: 0, secondsOnPage: null },
    choices: { all: 0, some: 0, none: 0 },
    countries: [],
    timezones: [],
    languages: [],
    topPaths: [],
    topConversions: [],
    referrers: [],
    campaigns: [],
    devices: [],
    browsers: [],
    daily: []
  };
}

function extractErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const record = error as { code?: unknown; cause?: unknown };
  if (typeof record.code === 'string') return record.code;
  if (record.cause) return extractErrorCode(record.cause);
  return undefined;
}

function isMissingAnalyticsSchemaError(error: unknown) {
  const code = extractErrorCode(error);
  return code === '42P01' || code === '42703';
}

function normalizeUrlPath(value: string) {
  const candidate = value.trim();
  if (!candidate.startsWith('/')) return '/';
  return candidate.replace(/\/+$/, '') || '/';
}

function asDateKey(value: string) {
  return value.slice(0, 10);
}

function isConversionEventType(value: string) {
  return value === 'cta_click' || value === 'contact_submit';
}

/** Counts visitors, not pages, so one reader of many pages weighs as much as anyone else. */
/** A visit as the report reads it: without the columns it has no use for. */
type SummaryRow = Omit<typeof analyticsEventsTable.$inferSelect, 'id' | 'userAgent' | 'os'>;

function countVisitors(rows: (SummaryRow)[], label: (row: (typeof rows)[number]) => string | undefined) {
  const seen = new Map<string, Set<string>>();
  for (const row of rows) {
    const name = label(row);
    if (name) seen.set(name, (seen.get(name) ?? new Set()).add(row.visitorId));
  }
  return [...seen]
    .map(([name, visitors]) => ({ label: name, count: visitors.size }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

const middle = (values: number[]) => (values.length ? values.sort((a, b) => a - b)[Math.floor(values.length / 2)] : null);

async function insertAnalyticsRow(input: {
  id?: string;
  details?: AnalyticsDetails;
  path: string;
  entityType: string;
  entityId?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  visitorId: string;
  sessionId: string;
  userAgent?: string | null;
  deviceType?: string | null;
  browser?: string | null;
  os?: string | null;
  isInternal?: boolean;
}) {
  await ensurePrivacyTables();
  await getDb().insert(analyticsEventsTable).values({
    id: input.id ?? randomUUID(),
    path: normalizeUrlPath(input.path),
    entityType: input.entityType || 'page',
    entityId: input.entityId?.trim() || null,
    referrer: (input.referrer ?? '').trim(),
    utmSource: input.utmSource?.trim() || null,
    utmMedium: input.utmMedium?.trim() || null,
    utmCampaign: input.utmCampaign?.trim() || null,
    visitorId: input.visitorId.trim(),
    sessionId: input.sessionId.trim(),
    userAgent: input.userAgent?.trim() || 'unknown',
    deviceType: input.deviceType ?? null,
    browser: input.browser ?? null,
    os: input.os ?? null,
    isInternal: input.isInternal ?? false,
    details: input.details ?? null,
    createdAt: nowIso()
  }).onConflictDoNothing();
}

export async function trackAnalyticsPageView(input: AnalyticsPageViewInput) {
  if (!env.databaseUrl) {
    return false;
  }

  try {
    await insertAnalyticsRow(input);
    // What this browser did before we knew it is one of ours leaves the statistics too.
    if (input.isInternal) {
      await getDb()
        .update(analyticsEventsTable)
        .set({ isInternal: true })
        .where(and(eq(analyticsEventsTable.visitorId, input.visitorId.trim()), eq(analyticsEventsTable.isInternal, false)));
    }
  } catch (error) {
    if (isMissingAnalyticsSchemaError(error)) {
      return false;
    }
    throw error;
  }

  return true;
}

export async function trackAnalyticsEvent(input: AnalyticsEventInput) {
  if (!env.databaseUrl) {
    return false;
  }

  try {
    await insertAnalyticsRow({
      path: input.path,
      entityType: input.eventType,
      entityId: input.label?.slice(0, 120) || null,
      referrer: input.referrer ?? '',
      utmSource: input.utmSource ?? '',
      utmMedium: input.utmMedium ?? '',
      utmCampaign: input.utmCampaign ?? '',
      visitorId: input.visitorId,
      sessionId: input.sessionId,
      userAgent: input.userAgent ?? 'unknown',
      deviceType: input.deviceType ?? null,
      browser: input.browser ?? null,
      os: input.os ?? null,
      isInternal: input.isInternal ?? false,
      details: input.details
    });
  } catch (error) {
    if (isMissingAnalyticsSchemaError(error)) {
      return false;
    }
    throw error;
  }

  return true;
}

/** Only the visitor who opened the page can add to it. */
export async function trackTimeOnPage(visitorId: string, view: string, seconds: number, scroll: number) {
  if (!env.databaseUrl) return;
  await ensurePrivacyTables();
  await getDb()
    .update(analyticsEventsTable)
    .set({ details: sql`coalesce(${analyticsEventsTable.details}, '{}'::jsonb) || ${JSON.stringify({ seconds, scroll })}::jsonb` })
    .where(and(eq(analyticsEventsTable.id, view), eq(analyticsEventsTable.visitorId, visitorId)));
}

export async function getViewCountsForPaths(paths: string[]): Promise<Map<string, number>> {
  if (!env.databaseUrl) return new Map();
  const uniquePaths = [...new Set(paths.filter(Boolean))];
  if (uniquePaths.length === 0) return new Map();

  try {
    // Counted by the database: one line for each page comes back, not one for each visit.
    const rows = await getDb()
      .select({ entityId: analyticsEventsTable.entityId, views: sql<number>`count(*)::int` })
      .from(analyticsEventsTable)
      .where(inArray(analyticsEventsTable.entityId, uniquePaths))
      .groupBy(analyticsEventsTable.entityId);

    return new Map(rows.flatMap((row) => (row.entityId ? [[row.entityId, row.views] as const] : [])));
  } catch (error) {
    if (isMissingAnalyticsSchemaError(error)) return new Map();
    throw error;
  }
}

export async function getAnalyticsSummary(days = 30, excludeInternal = true): Promise<AnalyticsSummary> {
  if (!env.databaseUrl) {
    return emptySummary(days, excludeInternal);
  }

  const safeDays = Math.min(Math.max(days, 1), 90);
  const cutoff = new Date(Date.now() - safeDays * 24 * 60 * 60 * 1000).toISOString();

  let rows;
  let choices;
  try {
    await ensurePrivacyTables();
    choices = await countChoices(cutoff);
    // Only the columns the report uses; the browser's long description of itself stays in the database.
    const e = analyticsEventsTable;
    rows = await getDb()
      .select({
        path: e.path, entityType: e.entityType, entityId: e.entityId, referrer: e.referrer, utmSource: e.utmSource,
        utmMedium: e.utmMedium, utmCampaign: e.utmCampaign, visitorId: e.visitorId, sessionId: e.sessionId,
        deviceType: e.deviceType, browser: e.browser, isInternal: e.isInternal, details: e.details, createdAt: e.createdAt
      })
      .from(analyticsEventsTable)
      .where(gte(analyticsEventsTable.createdAt, cutoff))
      .orderBy(desc(analyticsEventsTable.createdAt))
      .limit(MAX_ANALYTICS_SUMMARY_ROWS);
  } catch (error) {
    if (isMissingAnalyticsSchemaError(error)) {
      return emptySummary(safeDays, excludeInternal);
    }
    throw error;
  }

  const internalPageViews = rows.filter((r) => r.isInternal && !isConversionEventType(r.entityType)).length;
  const workingRows = excludeInternal ? rows.filter((r) => !r.isInternal) : rows;

  const pageViewRows = workingRows.filter((r) => !isConversionEventType(r.entityType));
  const conversionRows = workingRows.filter((r) => isConversionEventType(r.entityType));
  const ctaRows = conversionRows.filter((r) => r.entityType === 'cta_click');
  const contactRows = conversionRows.filter((r) => r.entityType === 'contact_submit');

  const pathMap = new Map<string, { path: string; entityType: string; entityId: string | null; views: number; visitors: Set<string>; seconds: number[]; scroll: number[] }>();
  const conversionMap = new Map<string, { eventType: string; label: string; path: string; count: number }>();
  const referrerMap = new Map<string, number>();
  const campaignMap = new Map<string, number>();
  const dailyMap = new Map<string, { date: string; views: number; visitors: Set<string> }>();
  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();

  for (const row of pageViewRows) {
    const pathKey = `${row.entityType}:${row.entityId ?? ''}:${row.path}`;
    const currentPath = pathMap.get(pathKey) ?? {
      path: row.path,
      entityType: row.entityType,
      entityId: row.entityId ?? null,
      views: 0,
      visitors: new Set<string>(),
      seconds: [] as number[],
      scroll: [] as number[]
    };
    if (typeof row.details?.seconds === 'number') currentPath.seconds.push(row.details.seconds);
    if (typeof row.details?.scroll === 'number') currentPath.scroll.push(row.details.scroll);
    currentPath.views += 1;
    currentPath.visitors.add(row.visitorId);
    pathMap.set(pathKey, currentPath);

    const referrer = sourceOf(row.utmSource, row.referrer, env.siteUrl);
    if (referrer) referrerMap.set(referrer, (referrerMap.get(referrer) ?? 0) + 1);

    const campaignLabel = [row.utmSource, row.utmMedium, row.utmCampaign].filter(Boolean).join(' / ') || 'none';
    campaignMap.set(campaignLabel, (campaignMap.get(campaignLabel) ?? 0) + 1);

    const date = asDateKey(row.createdAt);
    const currentDay = dailyMap.get(date) ?? { date, views: 0, visitors: new Set<string>() };
    currentDay.views += 1;
    currentDay.visitors.add(row.visitorId);
    dailyMap.set(date, currentDay);

    const device = row.deviceType ?? 'Unknown';
    deviceMap.set(device, (deviceMap.get(device) ?? 0) + 1);

    const browser = row.browser ?? 'Unknown';
    browserMap.set(browser, (browserMap.get(browser) ?? 0) + 1);
  }

  for (const row of conversionRows) {
    const label = row.entityId?.trim() || 'Unlabeled';
    const conversionKey = `${row.entityType}:${label}:${row.path}`;
    const currentConversion = conversionMap.get(conversionKey) ?? {
      eventType: row.entityType,
      label,
      path: row.path,
      count: 0
    };
    currentConversion.count += 1;
    conversionMap.set(conversionKey, currentConversion);
  }

  const uniqueSessions = new Set(pageViewRows.map((r) => r.sessionId)).size;
  const leadRows = conversionRows.filter((r) => isLead(r.entityType, r.entityId));
  const visitorCount = new Set(pageViewRows.map((r) => r.visitorId)).size;
  // Of the people who visited, how many asked for something. Playing a video is no lead.
  const leadPeople = new Set(leadRows.map((r) => r.visitorId)).size;
  const conversionRate = visitorCount > 0 ? Math.min(100, Math.round((leadPeople / visitorCount) * 1000) / 10) : 0;
  const avgPagesPerSession = uniqueSessions > 0 ? Math.round((pageViewRows.length / uniqueSessions) * 10) / 10 : 0;

  return {
    available: true,
    days: safeDays,
    excludeInternal,
    totals: {
      pageViews: pageViewRows.length,
      uniqueVisitors: visitorCount,
      leads: leadRows.length,
      ctaClicks: ctaRows.length,
      contactLeads: contactRows.length,
      internalViews: internalPageViews
    },
    insights: {
      conversionRate,
      avgPagesPerSession,
      secondsOnPage: middle(pageViewRows.flatMap((row) => row.details?.seconds ?? []))
    },
    choices,
    countries: countVisitors(pageViewRows, (row) => row.details?.country && (row.details.country === 'ID' ? 'Indonesia' : 'Other countries')),
    timezones: countVisitors(pageViewRows, (row) => row.details?.timezone),
    languages: countVisitors(pageViewRows, (row) => row.details?.language),
    topPaths: Array.from(pathMap.values())
      .map((entry) => ({
        path: entry.path,
        entityType: entry.entityType,
        entityId: entry.entityId,
        views: entry.views,
        visitors: entry.visitors.size,
        seconds: middle(entry.seconds),
        scroll: middle(entry.scroll)
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10),
    topConversions: Array.from(conversionMap.values()).sort((a, b) => b.count - a.count).slice(0, 10),
    referrers: Array.from(referrerMap.entries())
      .map(([referrer, views]) => ({ referrer, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    campaigns: Array.from(campaignMap.entries())
      .map(([label, views]) => ({ label, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    devices: Array.from(deviceMap.entries())
      .map(([deviceType, count]) => ({ deviceType, count }))
      .sort((a, b) => b.count - a.count),
    browsers: Array.from(browserMap.entries())
      .map(([browser, count]) => ({ browser, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    daily: Array.from(dailyMap.values())
      .map((entry) => ({
        date: entry.date,
        views: entry.views,
        visitors: entry.visitors.size
      }))
      .sort((a, b) => (a.date > b.date ? 1 : -1))
  };
}
