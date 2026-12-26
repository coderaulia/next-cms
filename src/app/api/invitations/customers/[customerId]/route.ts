import { NextResponse } from 'next/server';

import { assertAdminPermission } from '@/features/cms/adminAuth';
import { readBody, refuse } from '@/features/invitations/access';
import { blockCustomer, makeResetToken } from '@/features/invitations/customers';

/** For the admin: `{ reset: true }` answers with a one-time password token, `{ blocked }` closes or opens an account. */
export async function POST(request: Request, { params }: { params: Promise<{ customerId: string }> }) {
  const auth = await assertAdminPermission(request, 'content:publish');
  if ('error' in auth) return auth.error;
  const read = await readBody(request, 1024);
  if ('error' in read) return read.error;
  const { customerId } = await params;
  if (read.body.reset === true) {
    const token = await makeResetToken(customerId);
    return token ? NextResponse.json({ token }) : refuse('missing', 404);
  }
  if (typeof read.body.blocked === 'boolean') {
    const customer = await blockCustomer(customerId, read.body.blocked);
    return customer ? NextResponse.json({ customer }) : refuse('missing', 404);
  }
  return refuse('fields', 400);
}
