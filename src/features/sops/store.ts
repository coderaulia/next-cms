import { and, asc, desc, eq, isNotNull, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { checklistsTable as checklists, proposalsTable as proposals, sopsTable as sops } from '@/db/schema';
import { getContactSubmission } from '@/features/cms/contactSubmissionsStore';
import { serviceOfLead } from '@/features/cms/leads';
import { showDate } from '@/features/proposals/proposal';
import { ensureProposalTables, getProposal } from '@/features/proposals/store';
import { nowIso } from '@/lib/utils';

import { periodStart, progress, projectSops, stepKeys, type Checklist, type Sop } from './sop';

/**
 * The live site has no step that updates its database, so the tables are made on first use.
 * Keep this in line with src/db/schema.ts.
 */
let ready: Promise<void> | null = null;
function ensureTables() {
  ready ??= makeTables().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function makeTables() {
  await ensureProposalTables();
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724506)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.checklists')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`
      create table public.sops (
        id text primary key not null,
        title text not null,
        summary text not null,
        service text,
        on_win boolean not null,
        repeat text not null,
        position integer not null,
        text text not null,
        updated_at timestamptz not null
      )`);
    await tx.execute(sql`
      create table public.checklists (
        id text primary key not null,
        title text not null,
        lead_id text constraint checklists_lead_id_contact_submissions_id_fk
          references public.contact_submissions(id) on delete cascade,
        proposal_id text constraint checklists_proposal_id_proposals_id_fk
          references public.proposals(id) on delete cascade,
        start_key text constraint checklists_start_key_unique unique,
        parts jsonb not null,
        done jsonb not null default '{}'::jsonb,
        note text not null default '',
        closed_at timestamptz,
        created_at timestamptz not null,
        updated_at timestamptz not null
      )`);
    await tx.execute(sql`create index checklists_lead_idx on public.checklists using btree (lead_id)`);
    await tx.execute(sql`alter table public.sops enable row level security`);
    await tx.execute(sql`alter table public.checklists enable row level security`);
  });
}

const sopColumns = {
  id: sops.id, title: sops.title, summary: sops.summary, service: sops.service,
  onWin: sops.onWin, repeat: sops.repeat, position: sops.position, text: sops.text
};

export async function listSops(): Promise<Sop[]> {
  await ensureTables();
  return getDb().select(sopColumns).from(sops).orderBy(asc(sops.position), asc(sops.title));
}

/** Adds them, and replaces the ones that have the same id. */
export async function saveSops(list: Sop[]) {
  await ensureTables();
  const updatedAt = nowIso();
  await getDb().transaction(async (tx) => {
    for (const sop of list) {
      const row = { ...sop, updatedAt };
      await tx.insert(sops).values(row).onConflictDoUpdate({ target: sops.id, set: row });
    }
  });
}

/** Checklists that were started keep their steps. */
export async function deleteSop(id: string) {
  await ensureTables();
  return (await getDb().delete(sops).where(eq(sops.id, id)).returning({ id: sops.id })).length > 0;
}

export async function listChecklists(): Promise<Checklist[]> {
  await ensureTables();
  return getDb().select().from(checklists).orderBy(desc(checklists.createdAt)).limit(500);
}

export async function getChecklist(id: string): Promise<Checklist | null> {
  await ensureTables();
  const [row] = await getDb().select().from(checklists).where(eq(checklists.id, id));
  return row ?? null;
}

const partOf = ({ id, title, text }: Sop) => ({ sopId: id, title, text });

async function insert(values: Pick<Checklist, 'title' | 'leadId' | 'proposalId' | 'parts'> & { startKey: string | null }): Promise<Checklist | null> {
  const now = nowIso();
  const [row] = await getDb()
    .insert(checklists)
    .values({ id: crypto.randomUUID(), ...values, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: checklists.startKey })
    .returning();
  return row ?? null;
}

const usualTitle = ({ title, repeat }: Sop) =>
  repeat ? `${repeat === 'weekly' ? 'Week' : 'Month'} of ${showDate(periodStart(repeat, new Date()), 'en')}` : title;

/** One SOP, started by hand. */
export async function startSop(sopId: string, title: string, leadId: string | null) {
  await ensureTables();
  const [sop] = await getDb().select(sopColumns).from(sops).where(eq(sops.id, sopId));
  return sop ? insert({ title: title || usualTitle(sop), leadId, proposalId: null, parts: [partOf(sop)], startKey: null }) : null;
}

/** The project checklist, once per client and service however often the status goes back and forth. Null when no SOP is set to start. */
async function startProject(project: { leadId: string | null; proposalId: string | null; title: string; service: Sop['service'] }): Promise<Checklist | null> {
  await ensureTables();
  const { service, ...rest } = project;
  const startKey = `${project.leadId ?? project.proposalId}:${service ?? ''}`;
  const find = async () => (await getDb().select().from(checklists).where(eq(checklists.startKey, startKey)))[0] ?? null;
  const parts = projectSops(await listSops(), [service]).map(partOf);
  return (await find()) ?? (parts.length ? ((await insert({ ...rest, parts, startKey })) ?? find()) : null);
}

export async function startForProposal(id: string) {
  const proposal = await getProposal(id);
  if (proposal?.status !== 'accepted') return null;
  // With a lead, the checklist follows the lead: deleting the proposal keeps it.
  const { leadId, service, data } = proposal;
  return startProject({ leadId, proposalId: leadId ? null : id, title: data.clientName || data.title, service });
}

/** From the proposal the client accepted, or else from the service they asked about. */
export async function startForLead(id: string): Promise<Checklist | null> {
  await ensureTables();
  const lead = await getContactSubmission(id);
  if (lead?.status !== 'won') return null;
  const accepted = await getDb()
    .select({ id: proposals.id })
    .from(proposals)
    .where(and(eq(proposals.leadId, id), eq(proposals.status, 'accepted')))
    .orderBy(asc(proposals.createdAt));
  if (accepted.length) {
    let first: Checklist | null = null;
    for (const proposal of accepted) {
      const started = await startForProposal(proposal.id);
      first ??= started;
    }
    return first;
  }
  return startProject({ leadId: id, proposalId: null, title: lead.company || lead.name, service: serviceOfLead(lead.serviceCategory)?.service ?? null });
}

/** Changes one step only, so two people can tick at the same time. A step that is ticked keeps its first name and time. */
export async function tickStep(id: string, step: string, done: boolean, by: string): Promise<Checklist | null> {
  const before = await getChecklist(id);
  if (!before || !stepKeys(before.parts).includes(step)) return null;
  const now = nowIso();
  const tick = JSON.stringify({ [step]: { by, at: now } });
  const [row] = await getDb()
    .update(checklists)
    .set({ done: done ? sql`${tick}::jsonb || ${checklists.done}` : sql`${checklists.done} - ${step}::text`, updatedAt: now })
    .where(eq(checklists.id, id))
    .returning();
  return row ?? null;
}

export async function changeChecklist(id: string, change: { note?: string; closed?: boolean }): Promise<Checklist | null> {
  await ensureTables();
  const now = nowIso();
  const [row] = await getDb()
    .update(checklists)
    .set({
      ...(change.note === undefined ? {} : { note: change.note }),
      ...(change.closed === undefined ? {} : { closedAt: change.closed ? now : null }),
      updatedAt: now
    })
    .where(eq(checklists.id, id))
    .returning();
  return row ?? null;
}

export async function deleteChecklist(id: string) {
  await ensureTables();
  return (await getDb().delete(checklists).where(eq(checklists.id, id)).returning({ id: checklists.id })).length > 0;
}

export type LeadChecklist = { id: string; title: string; done: number; total: number };
export async function checklistsByLead() {
  await ensureTables();
  const rows = await getDb().select().from(checklists).where(isNotNull(checklists.leadId)).orderBy(desc(checklists.createdAt));
  const byLead = new Map<string, LeadChecklist[]>();
  for (const row of rows) byLead.set(row.leadId!, [...(byLead.get(row.leadId!) ?? []), { id: row.id, title: row.title, ...progress(row) }]);
  return byLead;
}
