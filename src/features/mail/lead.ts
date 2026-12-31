import { desc, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { contactSubmissionsTable as table } from '@/db/schema';
import { leadStatuses } from '@/features/cms/leads';
import type { ContactSubmissionStatus } from '@/features/cms/types';
import { env } from '@/services/env';

/** The newest lead with this address; undefined when leads cannot be looked up. */
export async function leadByEmail(address: string) {
  if (!env.databaseUrl || !address) return undefined;
  try {
    const [row] = await getDb()
      .select({ name: table.name, status: table.status })
      .from(table)
      .where(sql`lower(${table.email}) = ${address.toLowerCase()}`)
      .orderBy(desc(table.createdAt))
      .limit(1);
    return row ? { name: row.name, status: leadStatuses[row.status as ContactSubmissionStatus] ?? row.status } : null;
  } catch {
    return undefined;
  }
}
