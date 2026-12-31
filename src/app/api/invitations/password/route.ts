import { NextResponse } from 'next/server';

import { accountRequest, refuse } from '@/features/invitations/access';
import { resetPassword, startSession } from '@/features/invitations/customers';
import { validatePassword } from '@/features/invitations/validators';

/** Sets a new password with the one-time link from our email, or from the admin. */
export async function POST(request: Request) {
  const asked = await accountRequest(request, 'invitation-password', 10, 60);
  if ('error' in asked) return asked.error;
  const password = validatePassword(asked.body.password);
  if (!password || typeof asked.body.token !== 'string') return refuse('fields', 400);
  const customer = await resetPassword(asked.body.token, password);
  if (!customer) return refuse('expired', 410);
  return startSession(NextResponse.json({ customer }), customer.id);
}
