import { createHash } from 'node:crypto';

import { after, NextResponse } from 'next/server';
import { z } from 'zod';

import { accountRequest, refuse } from '@/features/invitations/access';
import { sendResetLink } from '@/features/invitations/resetMail';
import { countAttempt } from '@/services/requestSecurity';
import { mailAvailable } from '@/services/mail';

const address = z.string().trim().toLowerCase().max(200).pipe(z.email());

/** Sends a link to choose a new password. The answer never says whether the email has an account. */
export async function POST(request: Request) {
  const asked = await accountRequest(request, 'invitation-forgot', 10, 100);
  if ('error' in asked) return asked.error;
  const email = address.safeParse(asked.body.email);
  if (!email.success) return refuse('fields', 400);
  if (!mailAvailable()) return refuse('mail', 503);
  // Counted for every address, with or without an account, so that nobody's mailbox can be filled.
  const key = `invitation-forgot-email:${createHash('sha256').update(email.data).digest('hex')}`;
  if (await countAttempt(key, 3, 3_600_000)) return refuse('slow', 429);
  const locale = asked.body.locale === 'id' ? 'id' : 'en';
  // After answering, so that the time says nothing either.
  after(() => sendResetLink(email.data, locale));
  return NextResponse.json({ ok: true });
}
