import { NextResponse } from 'next/server';

import { guestRequest } from '@/features/invitations/respond';
import { markOpened } from '@/features/invitations/store';

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const asked = await guestRequest(request, (await params).key);
  if ('error' in asked) return asked.error;
  if (!asked.guest.openedAt) await markOpened(asked.guest.id);
  return NextResponse.json({ ok: true });
}
