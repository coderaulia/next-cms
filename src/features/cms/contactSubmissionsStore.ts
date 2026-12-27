import { desc, eq, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { contactSubmissionsTable } from '@/db/schema';
import { forgetLead } from '@/features/privacy/store';
import { env } from '@/services/env';

import { nowIso } from './storeShared';
import type { ContactSubmission, ContactSubmissionStatus } from './types';

function assertDatabaseMode() {
  if (!env.databaseUrl) {
    throw new Error('Contact submissions require DATABASE_URL.');
  }
}

/**
 * The live site has no step that updates its database, so the phone number is added on first use.
 * Everything here reads or writes that column, so all of it has to wait for this. Keep in line with src/db/schema.ts.
 */
let ready: Promise<void> | null = null;
export function ensureLeadPhone() {
  ready ??= addPhone().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function addPhone() {
  const found = await getDb().execute(sql`
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'contact_submissions' and column_name = 'phone'`);
  if (found.rows.length) return;
  await getDb().execute(sql`alter table public.contact_submissions add column if not exists phone text not null default ''`);
}

function rowToSubmission(row: typeof contactSubmissionsTable.$inferSelect): ContactSubmission {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    serviceCategory: row.serviceCategory,
    projectOverview: row.projectOverview,
    status: row.status as ContactSubmissionStatus,
    createdAt: row.createdAt
  };
}

export async function listContactSubmissions(): Promise<ContactSubmission[]> {
  assertDatabaseMode();
  await ensureLeadPhone();
  const rows = await getDb()
    .select()
    .from(contactSubmissionsTable)
    .orderBy(desc(contactSubmissionsTable.createdAt));

  return rows.map(rowToSubmission);
}

export async function getContactSubmission(id: string): Promise<ContactSubmission | null> {
  assertDatabaseMode();
  await ensureLeadPhone();
  const [row] = await getDb().select().from(contactSubmissionsTable).where(eq(contactSubmissionsTable.id, id));
  return row ? rowToSubmission(row) : null;
}

export async function createContactSubmission(
  input: Omit<ContactSubmission, 'id' | 'status' | 'createdAt'>
): Promise<ContactSubmission> {
  assertDatabaseMode();
  await ensureLeadPhone();

  const submission: ContactSubmission = {
    id: crypto.randomUUID(),
    status: 'new',
    createdAt: nowIso(),
    ...input
  };

  await getDb().insert(contactSubmissionsTable).values(submission);
  return submission;
}

export async function deleteContactSubmission(id: string) {
  assertDatabaseMode();
  const rows = await getDb().delete(contactSubmissionsTable).where(eq(contactSubmissionsTable.id, id)).returning({ id: contactSubmissionsTable.id });
  if (rows.length) await forgetLead('contact', id);
  return rows.length > 0;
}

export async function updateContactSubmissionStatus(
  id: string,
  status: ContactSubmissionStatus
): Promise<ContactSubmission | null> {
  assertDatabaseMode();
  await ensureLeadPhone();

  const rows = await getDb()
    .update(contactSubmissionsTable)
    .set({ status })
    .where(eq(contactSubmissionsTable.id, id))
    .returning();

  return rows[0] ? rowToSubmission(rows[0]) : null;
}

