import { and, asc, eq, inArray, isNotNull, isNull, lt, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { analyticsEventsTable as events, consentRecordsTable as records, invitationsTable, leadDetailsTable as leads, requestRateLimitsTable } from '@/db/schema';
import { deleteOldNotifications } from '@/features/cms/notifications';
import { nowIso } from '@/features/cms/storeShared';
import { deleteInvitation } from '@/features/invitations/store';
import { env } from '@/services/env';

import { policyVersion, type Consent } from './consent';

/**
 * The live site has no step that updates its database, so what privacy needs is added on first use.
 * Keep this in line with src/db/schema.ts.
 */
let ready: Promise<void> | null = null;
export function ensurePrivacyTables() {
  ready ??= makeTables().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function makeTables() {
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724502)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.lead_details')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`alter table if exists public.analytics_events add column if not exists details jsonb`);
    await tx.execute(sql`
      create table public.consent_records (
        id text primary key not null,
        visitor_id text,
        statistics boolean not null,
        marketing boolean not null,
        policy_version text not null,
        locale text not null,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`create index consent_records_created_at_idx on public.consent_records using btree (created_at)`);
    await tx.execute(sql`
      create table public.lead_details (
        lead_type text not null,
        lead_id text not null,
        offers boolean not null default false,
        policy_version text not null,
        visitor_id text,
        source jsonb,
        created_at timestamptz not null,
        constraint lead_details_lead_type_lead_id_pk primary key (lead_type, lead_id)
      )`);
    await tx.execute(sql`create index lead_details_visitor_idx on public.lead_details using btree (visitor_id)`);
    await tx.execute(sql`alter table public.consent_records enable row level security`);
    await tx.execute(sql`alter table public.lead_details enable row level security`);
  });
}

/** Keeps the answer as proof, and deletes what was collected under a permission that is now withdrawn. */
export async function recordConsent(now: Consent, before: string | null, locale: string) {
  if (!env.databaseUrl) return;
  await ensurePrivacyTables();
  if (before && !now.statistics) await getDb().delete(events).where(eq(events.visitorId, before));
  // The origin of a lead is drawn from the pages viewed, so it needs both permissions.
  if (before && !(now.marketing && now.statistics)) {
    await getDb().update(leads).set({ source: null, visitorId: null }).where(eq(leads.visitorId, before));
  }
  if (before && !now.marketing) {
    await getDb()
      .update(events)
      .set({ details: sql`${events.details} - 'click'` })
      .where(and(eq(events.visitorId, before), isNotNull(events.details)));
  }
  await getDb().insert(records).values({
    id: crypto.randomUUID(),
    visitorId: now.visitorId ?? before,
    statistics: now.statistics,
    marketing: now.marketing,
    policyVersion,
    locale,
    createdAt: nowIso()
  });
}

export type LeadType = 'contact' | 'customer';

/** How someone who wrote or registered had found us. */
export type LeadSource = {
  firstPage: string;
  firstVisit: string;
  referrer: string;
  /** source / medium / campaign of the last ad or link that was tagged */
  campaign: string;
  /** Such as "gclid", for a click on an ad */
  click: string;
  pages: number;
  visits: number;
  country: string;
};

export type LeadDetails = { offers: boolean; source: LeadSource | null };

async function findSource(visitorId: string): Promise<LeadSource | null> {
  const rows = await getDb().select().from(events).where(eq(events.visitorId, visitorId)).orderBy(asc(events.createdAt)).limit(1000);
  const views = rows.filter((row) => row.entityType !== 'cta_click' && row.entityType !== 'contact_submit');
  if (!views.length) return null;
  const tagged = views.filter((row) => row.utmSource || row.utmCampaign).at(-1);
  return {
    firstPage: views[0].path,
    firstVisit: new Date(views[0].createdAt).toISOString(),
    referrer: views[0].referrer,
    campaign: tagged ? [tagged.utmSource, tagged.utmMedium, tagged.utmCampaign].filter(Boolean).join(' / ') : '',
    click: views.map((row) => row.details?.click?.split('=')[0]).filter(Boolean).at(-1) ?? '',
    pages: views.length,
    visits: new Set(views.map((row) => row.sessionId)).size,
    country: views.at(-1)?.details?.country ?? ''
  };
}

/** Never throws: a message or an account matters more than where it came from. */
export async function saveLead(type: LeadType, id: string, offers: boolean, consent: Consent | null) {
  try {
    await ensurePrivacyTables();
    const visitorId = consent?.marketing && consent.statistics ? consent.visitorId : null;
    await getDb()
      .insert(leads)
      .values({
        leadType: type, leadId: id, offers, policyVersion, visitorId,
        source: visitorId ? await findSource(visitorId) : null,
        createdAt: nowIso()
      })
      .onConflictDoNothing();
  } catch (error) {
    console.error('[privacy] lead details not saved:', error instanceof Error ? error.message : 'unknown error');
  }
}

export async function leadDetails(type: LeadType, ids?: string[]): Promise<Map<string, LeadDetails>> {
  await ensurePrivacyTables();
  const rows = await getDb()
    .select()
    .from(leads)
    .where(and(eq(leads.leadType, type), ids ? inArray(leads.leadId, ids) : undefined));
  return new Map(rows.map((row) => [row.leadId, { offers: row.offers, source: row.source }]));
}

export async function forgetLead(type: LeadType, id: string) {
  await ensurePrivacyTables();
  await getDb().delete(leads).where(and(eq(leads.leadType, type), eq(leads.leadId, id)));
}

export async function countChoices(since: string) {
  await ensurePrivacyTables();
  const [row] = await getDb()
    .select({
      all: sql<number>`count(*) filter (where ${records.statistics} and ${records.marketing})::int`,
      some: sql<number>`count(*) filter (where ${records.statistics} <> ${records.marketing})::int`,
      none: sql<number>`count(*) filter (where not ${records.statistics} and not ${records.marketing})::int`
    })
    .from(records)
    .where(sql`${records.createdAt} >= ${since}`);
  return row;
}

const monthsAgo = (months: number) => {
  const date = new Date();
  date.setUTCMonth(date.getUTCMonth() - months);
  return date.toISOString();
};

/** Deletes what the privacy policy says we no longer keep. The periods here and in src/content/legal must agree. */
export async function cleanUp() {
  await ensurePrivacyTables();
  const db = getDb();
  await db.delete(events).where(lt(events.createdAt, monthsAgo(12)));
  await db.delete(records).where(lt(records.createdAt, monthsAgo(24)));
  await db.delete(requestRateLimitsTable).where(lt(requestRateLimitsTable.resetAt, nowIso()));
  await deleteOldNotifications();
  const made = await db.execute<{ name: string | null }>(sql`select to_regclass('public.invitations')::text as name`);
  if (!made.rows[0]?.name) return;
  const abandoned = await db
    .select({ id: invitationsTable.id })
    .from(invitationsTable)
    .where(and(isNull(invitationsTable.publishedAt), isNotNull(invitationsTable.customerId), lt(invitationsTable.updatedAt, monthsAgo(12))))
    .limit(50);
  for (const { id } of abandoned) await deleteInvitation(id);
}

let lastCleanUp = 0;
/** The site has no scheduler, so visits start the daily clean-up. */
export function cleanUpDaily() {
  if (!env.databaseUrl || Date.now() - lastCleanUp < 86_400_000) return;
  lastCleanUp = Date.now();
  void cleanUp().catch((error) => console.error('[privacy] clean-up failed:', error instanceof Error ? error.message : 'unknown error'));
}
