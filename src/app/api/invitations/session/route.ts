import { createHash } from 'node:crypto';

import { NextResponse } from 'next/server';

import { accountRequest, refuse } from '@/features/invitations/access';
import { currentCustomer, endSession, loginCustomer, startSession } from '@/features/invitations/customers';
import { invitationsAvailable } from '@/features/invitations/store';
import { assertCsrfToken, assertRateLimit, assertTrustedMutationRequest } from '@/services/requestSecurity';

/** Who is logged in; `customer` is null for a visitor. */
export async function GET(request: Request) {
  return NextResponse.json({ customer: await currentCustomer(request) });
}

export async function POST(request: Request) {
  const asked = await accountRequest(request, 'invitation-login', 40, 1000);
  if ('error' in asked) return asked.error;
  const { email, password } = asked.body;
  if (typeof email !== 'string' || typeof password !== 'string' || email.length > 200 || password.length > 200) return refuse('wrong', 401);
  // Ten tries for one account in fifteen minutes, wherever they come from.
  const account = createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 24);
  if (await assertRateLimit(request, `invitation-login:${account}`, 10, 900_000)) return refuse('slow', 429);
  const customer = await loginCustomer(email, password);
  if (!customer) return refuse('wrong', 401);
  return startSession(NextResponse.json({ customer }), customer.id);
}

export async function DELETE(request: Request) {
  const blocked = assertTrustedMutationRequest(request) ?? assertCsrfToken(request);
  if (blocked) return blocked;
  if (!invitationsAvailable()) return refuse('unavailable', 503);
  return endSession(request, NextResponse.json({ ok: true }));
}
