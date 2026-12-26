import { NextResponse } from 'next/server';

import { assertAdminPermission } from '@/features/cms/adminAuth';
import {
  assertCsrfToken,
  assertRateLimit,
  assertTrustedMutationRequest,
  getClientIdentifier,
  readJsonWithLimit
} from '@/services/requestSecurity';

import { currentCustomer } from './customers';
import { getInvitation, invitationsAvailable } from './store';
import type { Invitation, InvitationCustomer } from './types';

/** Errors are short codes; the page has the words for them in both languages. */
export const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

type Who = { admin: true; customer: null } | { admin: false; customer: InvitationCustomer };

/** The admin works with `?as=admin` and an admin login; everyone else is a customer with an account of their own. */
export async function whoIsAsking(request: Request): Promise<Who | { error: NextResponse }> {
  if (!invitationsAvailable()) return { error: refuse('unavailable', 503) };
  if (new URL(request.url).searchParams.get('as') === 'admin') {
    const auth = await assertAdminPermission(request, 'content:edit');
    return 'error' in auth ? auth : { admin: true, customer: null };
  }
  const blocked = assertTrustedMutationRequest(request) ?? assertCsrfToken(request);
  if (blocked) return { error: blocked };
  const customer = await currentCustomer(request);
  if (!customer) return { error: refuse('login', 401) };
  if (request.method !== 'GET' && (await assertRateLimit(request, `invitation-customer:${customer.id}`, 400, 600_000))) {
    return { error: refuse('slow', 429) };
  }
  return { admin: false, customer };
}

/** The invitation in the address, only for the customer who made it or an admin. */
export async function openInvitation(request: Request, id: string): Promise<(Who & { invitation: Invitation }) | { error: NextResponse }> {
  const who = await whoIsAsking(request);
  if ('error' in who) return who;
  const invitation = await getInvitation(id);
  if (!invitation || (!who.admin && invitation.customerId !== who.customer.id)) return { error: refuse('missing', 404) };
  return { ...who, invitation };
}

export async function readBody(request: Request, maxBytes = 64 * 1024): Promise<{ body: Record<string, unknown> } | { error: NextResponse }> {
  const read = await readJsonWithLimit(request, maxBytes);
  if (!read.ok) return { error: read.response };
  return { body: read.value && typeof read.value === 'object' ? (read.value as Record<string, unknown>) : {} };
}

/**
 * Limits for people without a login. Behind a host that does not say who the visitor is, everyone shares one
 * counter, so that one has to be wide enough for all.
 */
export async function assertVisitorLimit(request: Request, scope: string, each: number, together: number) {
  const known = !['direct-client', 'unknown'].includes(getClientIdentifier(request));
  return (await assertRateLimit(request, scope, known ? each : together, 3_600_000)) ? refuse('slow', 429) : null;
}

/** The checks before anything about an account: our own page, not too often, and a database to keep it in. */
export async function accountRequest(request: Request, scope: string, each: number, together: number) {
  if (!invitationsAvailable()) return { error: refuse('unavailable', 503) };
  const blocked =
    assertTrustedMutationRequest(request) ?? assertCsrfToken(request) ?? (await assertVisitorLimit(request, scope, each, together));
  return blocked ? { error: blocked } : readBody(request, 4 * 1024);
}
