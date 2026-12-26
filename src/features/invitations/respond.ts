import { NextResponse } from 'next/server';

import { assertRateLimit, assertTrustedMutationRequest, readJsonWithLimit } from '@/services/requestSecurity';

import { findGuest, isOnline } from './store';

export const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** The checks every message from a guest's page goes through. The secret key in the address says who is asking. */
export async function guestRequest(request: Request, key: string) {
  const blocked = assertTrustedMutationRequest(request);
  if (blocked) return { error: blocked };
  const found = await findGuest(key);
  if (!found || !isOnline(found.invitation)) return { error: refuse('Tautan undangan ini tidak berlaku.', 404) };
  // Counted per guest: hundreds of guests may answer in the same hour, some from the same network.
  if (await assertRateLimit(request, `invitation:${found.guest.id}`, 20, 600_000)) {
    return { error: refuse('Terlalu banyak percobaan. Silakan coba lagi beberapa menit lagi.', 429) };
  }
  const body = await readJsonWithLimit(request, 8 * 1024);
  if (!body.ok) return { error: body.response };
  return { ...found, body: body.value };
}
