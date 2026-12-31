import { after, NextResponse } from 'next/server';

import { alertAdmins } from '@/features/alerts/alerts';
import { accountRequest, readBody, refuse, whoIsAsking } from '@/features/invitations/access';
import { deleteCustomer, isPasswordOf, registerCustomer, startSession } from '@/features/invitations/customers';
import { validateRegistration } from '@/features/invitations/validators';
import { consentOf } from '@/features/privacy/request';
import { saveLead } from '@/features/privacy/store';
import { countLogin } from '@/services/requestSecurity';

/** Registers a customer and logs them in. */
export async function POST(request: Request) {
  const asked = await accountRequest(request, 'invitation-register', 5, 60);
  if ('error' in asked) return asked.error;
  const input = validateRegistration(asked.body);
  if (!input) return refuse('fields', 400);
  const customer = await registerCustomer(input);
  if (!customer) return refuse('taken', 409);
  await saveLead('customer', customer.id, asked.body.offers === true, consentOf(request));
  after(() => alertAdmins({ title: 'New invitation customer', message: customer.name, entityType: 'customer', entityId: customer.id }));
  return startSession(NextResponse.json({ customer }, { status: 201 }), customer.id);
}

/** Deletes the account with its invitations, guest lists and photos. Asks for the password again. */
export async function DELETE(request: Request) {
  const who = await whoIsAsking(request);
  if ('error' in who) return who.error;
  if (who.admin) return refuse('forbidden', 403);
  if (await countLogin(request, 'invitation-login-email', who.customer.email, 10, 900_000)) return refuse('slow', 429);
  const read = await readBody(request, 1024);
  if ('error' in read) return read.error;
  if (typeof read.body.password !== 'string' || !(await isPasswordOf(who.customer.id, read.body.password))) return refuse('password', 403);
  await deleteCustomer(who.customer.id);
  return NextResponse.json({ ok: true });
}
