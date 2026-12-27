import { NextResponse } from 'next/server';

import { wordsFor } from '@/content/invitationPage';
import { assertRateLimit, assertTrustedMutationRequest, readJsonWithLimit } from '@/services/requestSecurity';

import { findGuest, isOnline } from './store';

export const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

export const refuseGuest = (error: string, status: number) => NextResponse.json({ error }, { status });

/** The checks every message from a guest's page goes through. The secret key in the address says who is asking. */
export async function guestAccess(request: Request, key: string, scope = 'invitation', limit = 20) {
  const blocked = assertTrustedMutationRequest(request);
  if (blocked) return { error: blocked };
  const found = await findGuest(key);
  if (!found) return { error: refuseGuest('Tautan undangan ini tidak berlaku.', 404) };
  const { errors } = wordsFor(found.invitation.data.language);
  if (!isOnline(found.invitation)) return { error: refuseGuest(errors.closed, 404) };
  // Counted per guest: hundreds of guests may answer in the same hour, some from the same network.
  if (await assertRateLimit(request, `${scope}:${found.guest.id}`, limit, 600_000)) {
    return { error: refuseGuest(errors.slow, 429) };
  }
  return found;
}

/** The same checks, for a message with a few fields of JSON. */
export async function guestRequest(request: Request, key: string, scope?: string, limit?: number) {
  const asked = await guestAccess(request, key, scope, limit);
  if ('error' in asked) return asked;
  const body = await readJsonWithLimit(request, 8 * 1024);
  if (!body.ok) return { error: body.response };
  return { ...asked, body: body.value };
}
