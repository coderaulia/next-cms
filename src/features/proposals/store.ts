import { and, desc, eq, inArray, isNotNull, ne, sql } from 'drizzle-orm';

import { defaultSettings } from '@/content/proposals';
import { getDb } from '@/db/client';
import { contactSubmissionsTable as leads, documentSettingsTable as settings, proposalsTable as proposals } from '@/db/schema';
import type { ContactSubmissionStatus } from '@/features/cms/types';
import { isObject, nowIso } from '@/lib/utils';

import { nextStatuses } from './proposal';
import type { Proposal, ProposalData, ProposalSettings, ProposalStatus } from './types';
import { validateProposalSettings } from './validators';

/**
 * The live site has no step that updates its database, so the tables are made on first use.
 * Keep this in line with src/db/schema.ts.
 */
let ready: Promise<void> | null = null;
export function ensureProposalTables() {
  ready ??= makeTables().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function makeTables() {
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724505)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.proposals')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`
      create table public.proposals (
        id text primary key not null,
        ref_no text not null constraint proposals_ref_no_unique unique,
        lead_id text constraint proposals_lead_id_contact_submissions_id_fk
          references public.contact_submissions(id) on delete cascade,
        service text not null,
        plan text not null,
        locale text not null,
        status text not null default 'draft',
        data jsonb not null,
        sent_at timestamptz,
        created_at timestamptz not null,
        updated_at timestamptz not null
      )`);
    await tx.execute(sql`create index proposals_lead_idx on public.proposals using btree (lead_id)`);
    await tx.execute(sql`
      create table public.document_settings (
        id text primary key not null,
        data jsonb not null,
        updated_at timestamptz not null
      )`);
    await tx.execute(sql`alter table public.proposals enable row level security`);
    await tx.execute(sql`alter table public.document_settings enable row level security`);
  });
}

const settingsId = 'proposals';

export async function getProposalSettings(): Promise<ProposalSettings> {
  await ensureProposalTables();
  const [row] = await getDb().select().from(settings).where(eq(settings.id, settingsId));
  const saved = validateProposalSettings(row?.data);
  if (!saved) throw new Error('The saved proposal settings cannot be read.');
  return saved;
}

/** Without what is still in our own words, so that improving those reaches everyone who did not change them. */
function changesOnly(value: unknown, original: unknown): unknown {
  if (!isObject(value) || !isObject(original)) return JSON.stringify(value) === JSON.stringify(original) ? undefined : value;
  const changed = Object.entries(value).map(([key, item]) => [key, changesOnly(item, original[key])] as const).filter(([, item]) => item !== undefined);
  return changed.length ? Object.fromEntries(changed) : undefined;
}

export async function saveProposalSettings(input: ProposalSettings) {
  await ensureProposalTables();
  const row = { data: changesOnly(input, defaultSettings) ?? {}, updatedAt: nowIso() };
  await getDb().insert(settings).values({ id: settingsId, ...row }).onConflictDoUpdate({ target: settings.id, set: row });
}

export async function listProposals(): Promise<Proposal[]> {
  await ensureProposalTables();
  return getDb().select().from(proposals).orderBy(desc(proposals.createdAt));
}

export type LeadProposal = Pick<Proposal, 'id' | 'refNo' | 'status'>;
export async function proposalsByLead() {
  await ensureProposalTables();
  const rows = await getDb()
    .select({ id: proposals.id, refNo: proposals.refNo, status: proposals.status, leadId: proposals.leadId })
    .from(proposals)
    .where(isNotNull(proposals.leadId))
    .orderBy(desc(proposals.createdAt));
  const byLead = new Map<string, LeadProposal[]>();
  for (const { leadId, ...item } of rows) byLead.set(leadId!, [...(byLead.get(leadId!) ?? []), item]);
  return byLead;
}

export async function getProposal(id: string): Promise<Proposal | null> {
  await ensureProposalTables();
  const [row] = await getDb().select().from(proposals).where(eq(proposals.id, id));
  return row ?? null;
}

export async function createProposal(input: Pick<Proposal, 'leadId' | 'service' | 'plan' | 'locale' | 'data'>): Promise<Proposal> {
  await ensureProposalTables();
  const now = nowIso();
  const series = `P-${input.data.date.slice(0, 4)}`;
  return getDb().transaction(async (tx) => {
    // Counted apart from the proposals, so that a deleted one never gives its number to another client.
    const [{ last }] = await tx
      .insert(settings)
      .values({ id: `number:${series}`, data: { last: 1 }, updatedAt: now })
      .onConflictDoUpdate({
        target: settings.id,
        set: { data: sql`jsonb_build_object('last', (${settings.data} ->> 'last')::int + 1)`, updatedAt: now }
      })
      .returning({ last: sql<number>`(${settings.data} ->> 'last')::int` });
    const [row] = await tx
      .insert(proposals)
      .values({ id: crypto.randomUUID(), refNo: `${series}-${String(last).padStart(3, '0')}`, ...input, createdAt: now, updatedAt: now })
      .returning();
    return row;
  });
}

/** Only a draft can change. Null when it is not one (any more). */
export async function updateProposal(id: string, data: ProposalData): Promise<Proposal | null> {
  await ensureProposalTables();
  const [row] = await getDb()
    .update(proposals)
    .set({ data, updatedAt: nowIso() })
    .where(and(eq(proposals.id, id), eq(proposals.status, 'draft')))
    .returning();
  return row ?? null;
}

const leadStatusFor: Partial<Record<ProposalStatus, ContactSubmissionStatus>> = { sent: 'proposal_sent', accepted: 'won', declined: 'lost' };

/** Moves the lead along too. Null when the proposal cannot get this status from the one it has. */
export async function setProposalStatus(id: string, status: ProposalStatus): Promise<Proposal | null> {
  await ensureProposalTables();
  const from = (Object.keys(nextStatuses) as ProposalStatus[]).filter((old) => nextStatuses[old].includes(status));
  return getDb().transaction(async (tx) => {
    const now = nowIso();
    const [before] = await tx.select().from(proposals).where(and(eq(proposals.id, id), inArray(proposals.status, from))).for('update');
    if (!before) return null;
    // Undoing "accepted" is not sending it again.
    const sentAt = status === 'draft' ? null : before.status === 'draft' ? now : before.sentAt;
    const [row] = await tx.update(proposals).set({ status, sentAt, updatedAt: now }).where(eq(proposals.id, id)).returning();

    const leadStatus = leadStatusFor[status];
    if (row.leadId && leadStatus) {
      const others = await tx
        .select({ status: proposals.status })
        .from(proposals)
        .where(and(eq(proposals.leadId, row.leadId), ne(proposals.id, id)));
      // Another proposal can still be open or accepted, and that says more about the lead than this one.
      const won = others.some((other) => other.status === 'accepted');
      const open = others.some((other) => other.status === 'sent');
      if (status === 'accepted' || (!won && !(status === 'declined' && open))) {
        await tx.update(leads).set({ status: leadStatus }).where(eq(leads.id, row.leadId));
      }
    }
    return row;
  });
}

export async function deleteProposal(id: string) {
  await ensureProposalTables();
  const rows = await getDb().delete(proposals).where(eq(proposals.id, id)).returning({ id: proposals.id });
  return rows.length > 0;
}
