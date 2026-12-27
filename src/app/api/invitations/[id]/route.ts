import { NextResponse } from 'next/server';

import { invitationPlans, planOf } from '@/config/invitation-plans';
import { assertAdminPermission } from '@/features/cms/adminAuth';
import { openInvitation, readBody, refuse } from '@/features/invitations/access';
import {
  cleanPhotos,
  deleteInvitation,
  guestLimit,
  lastDayOnline,
  listGuests,
  listInvitations,
  listPhotos,
  updateInvitation,
  type InvitationChange
} from '@/features/invitations/store';
import { cleanSongs, listSongs } from '@/features/invitations/song';
import { picturesOf } from '@/features/invitations/types';
import { leadDetails } from '@/features/privacy/store';
import { liveRefusal, sameWedding, validateInvitation } from '@/features/invitations/validators';

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const { invitation, admin } = asked;
  const customer = admin && invitation.customerId
    ? ((await listInvitations(invitation.customerId)).find((item) => item.id === invitation.id)?.customer ?? null)
    : null;
  return NextResponse.json({
    invitation,
    guests: await listGuests(invitation.id),
    lastDay: lastDayOnline(invitation),
    customer,
    lead: customer ? ((await leadDetails('customer', [customer.id])).get(customer.id) ?? null) : null
  });
}

/** `data`, `plan` and `newDoorKey` for the customer; the admin also sets `status` and `onlineUntil`, and with `override` publishes what is not complete. */
export async function PUT(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  const read = await readBody(request);
  if ('error' in read) return read.error;
  const { invitation, admin } = asked;
  const { body } = read;
  const change: InvitationChange = {};

  if (body.status !== undefined || body.onlineUntil !== undefined) {
    // Publishing is the step that follows a payment, so it asks for more than editing.
    const auth = admin ? await assertAdminPermission(request, 'content:publish') : { error: refuse('forbidden', 403) };
    if ('error' in auth) return auth.error;
    if (body.status !== undefined) {
      if (body.status !== 'draft' && body.status !== 'waiting' && body.status !== 'live') return refuse('fields', 400);
      change.status = body.status;
    }
    if (body.onlineUntil !== undefined) {
      if (typeof body.onlineUntil !== 'string' || !/^(20\d{2}-\d{2}-\d{2})?$/.test(body.onlineUntil)) return refuse('fields', 400);
      change.onlineUntil = body.onlineUntil;
    }
  }

  if (body.plan !== undefined) {
    const plan = invitationPlans.find((item) => item.id === body.plan);
    if (!plan) return refuse('fields', 400);
    // After ordering, the price is agreed.
    if (!admin && invitation.status !== 'draft') return refuse('ordered', 409);
    change.plan = plan.id;
  }

  if (body.data !== undefined) {
    const data = validateInvitation(body.data);
    if (!data) return refuse('fields', 400);
    if (!admin && invitation.publishedAt && !sameWedding(invitation.data, data)) return refuse('fixed', 409);
    const owned = new Set((await listPhotos(invitation.id)).map((photo) => photo.url));
    if (picturesOf(data).some((url) => !owned.has(url))) return refuse('fields', 400);
    // A song too: only one that was uploaded for this invitation.
    if (data.music.url && !(await listSongs(invitation.id)).some((song) => song.url === data.music.url)) return refuse('fields', 400);
    change.data = data;
  }
  if (body.newDoorKey === true) change.newDoorKey = true;

  const after = { ...invitation, ...change };
  const plan = planOf(after.plan);
  if ((change.data || change.plan) && picturesOf(after.data).length > plan.photos) return refuse('photos', 409);
  if (change.plan && (await listGuests(invitation.id)).length > guestLimit(plan.id, invitation.publishedAt !== null)) return refuse('guests', 409);
  // Guests must never meet a half-filled invitation.
  if (after.status === 'live' && (change.data || change.status)) {
    // Setting the status has asked for the right to publish above; for others `override` does nothing.
    const refused = liveRefusal(invitation, after.data, change.status === 'live' && body.override === true);
    if (refused) return refuse(refused, 409);
  }

  const saved = await updateInvitation(invitation.id, change);
  if (!saved) return change.plan ? refuse('guests', 409) : refuse('missing', 404);
  if (change.data) {
    await cleanPhotos(saved.id, picturesOf(saved.data));
    await cleanSongs(saved.id, saved.data.music.url);
  }
  return NextResponse.json({ invitation: saved, lastDay: lastDayOnline(saved) });
}

/** A customer can delete what is not paid for yet; a published invitation only by an admin. */
export async function DELETE(request: Request, { params }: Context) {
  const asked = await openInvitation(request, (await params).id);
  if ('error' in asked) return asked.error;
  if (asked.admin) {
    const auth = await assertAdminPermission(request, 'content:delete');
    if ('error' in auth) return auth.error;
  } else if (asked.invitation.publishedAt) return refuse('forbidden', 403);
  return (await deleteInvitation(asked.invitation.id)) ? NextResponse.json({ ok: true }) : refuse('missing', 404);
}
