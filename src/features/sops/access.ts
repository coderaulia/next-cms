import { assertAdminPermission, logAdminAuditEvent } from '@/features/cms/adminAuth';
import type { AdminPermission } from '@/features/cms/types';
import { refuse } from '@/features/proposals/access';
import { env } from '@/services/env';

import type { Checklist } from './sop';

export async function openSops(request: Request, permission: AdminPermission) {
  const auth = await assertAdminPermission(request, permission);
  if ('error' in auth) return auth;
  return env.databaseUrl ? auth : { error: refuse('SOPs need a database (DATABASE_URL).', 503) };
}

/** Never stops the work itself. The log has no names of clients. */
export const logSop = (request: Request, userId: string, action: string, id: string) =>
  logAdminAuditEvent(request, { action, entityType: action.split('.')[0], entityId: id, userId, metadata: {} }).catch(() => undefined);

/** A status that was saved stays saved, also when its checklist could not start; Contact Leads then offers a button for it. */
export const startQuietly = (start: Promise<Checklist | null>) =>
  start.catch((error) => {
    console.error('[sops] the checklist did not start:', error instanceof Error ? error.message : 'unknown error');
    return null;
  });
