import { NextResponse } from 'next/server';

import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import type { AdminPermission } from '@/features/cms/types';
import { env } from '@/services/env';
import { readJsonWithLimit } from '@/services/requestSecurity';

export const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function openProposals(request: Request, permission: AdminPermission) {
  const auth = await assertAdminPermission(request, permission);
  if ('error' in auth) return auth;
  return env.databaseUrl ? auth : { error: refuse('Proposals need a database (DATABASE_URL).', 503) };
}

export async function readInput(request: Request, maxBytes = 128 * 1024): Promise<{ input: unknown } | { error: NextResponse }> {
  const read = await readJsonWithLimit(request, maxBytes);
  return read.ok ? { input: read.value } : { error: read.response };
}

/** Never stops the work itself. The log names the number of the proposal, not the client. */
export const logProposal = (request: Request, userId: string, action: string, id: string, metadata: Record<string, string>) =>
  logAdminAuditEvent(request, { action: `proposal.${action}`, entityType: 'proposal', entityId: id, userId, metadata }).catch(() => undefined);
