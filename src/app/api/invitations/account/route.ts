import { NextResponse } from 'next/server';

import { accountRequest, refuse } from '@/features/invitations/access';
import { registerCustomer, startSession } from '@/features/invitations/customers';
import { validateRegistration } from '@/features/invitations/validators';

/** Registers a customer and logs them in. */
export async function POST(request: Request) {
  const asked = await accountRequest(request, 'invitation-register', 5, 60);
  if ('error' in asked) return asked.error;
  const input = validateRegistration(asked.body);
  if (!input) return refuse('fields', 400);
  const customer = await registerCustomer(input);
  if (!customer) return refuse('taken', 409);
  return startSession(NextResponse.json({ customer }, { status: 201 }), customer.id);
}
