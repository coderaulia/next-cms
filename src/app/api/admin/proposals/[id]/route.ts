import { NextResponse } from 'next/server';

import { getSettings } from '@/features/cms/contentStore';
import { shownPayment } from '@/features/cms/payment';
import { logProposal, openProposals, readInput, refuse } from '@/features/proposals/access';
import { sendRefusal } from '@/features/proposals/proposal';
import { deleteProposal, getProposal, setProposalStatus, updateProposal } from '@/features/proposals/store';
import { startForProposal } from '@/features/sops/store';
import { startQuietly } from '@/features/sops/access';
import type { Sender } from '@/features/proposals/types';
import { validateProposalData, validateProposalStatus } from '@/features/proposals/validators';

type Context = { params: Promise<{ id: string }> };
const gone = () => refuse('This proposal no longer exists.', 404);

export async function GET(request: Request, { params }: Context) {
  const auth = await openProposals(request, 'content:read');
  if ('error' in auth) return auth.error;
  const [proposal, { general, contact, payment }] = await Promise.all([getProposal((await params).id), getSettings()]);
  if (!proposal) return gone();
  const sender: Sender = { name: general.siteName, email: contact.emailValue, address: contact.addressLine1, accounts: shownPayment(payment).accounts };
  return NextResponse.json({ proposal, sender });
}

export async function PUT(request: Request, { params }: Context) {
  const auth = await openProposals(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request);
  if ('error' in read) return read.error;
  const data = validateProposalData(read.input);
  if (!data) return refuse('Check the date, price, payments (100% together) and the length of the texts.', 400);
  const { id } = await params;
  const proposal = await updateProposal(id, data);
  if (!proposal) return (await getProposal(id)) ? refuse('Only a draft can be changed. Put it back to draft first.', 409) : gone();
  await logProposal(request, auth.session.user.id, 'update', id, { refNo: proposal.refNo });
  return NextResponse.json({ proposal });
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await openProposals(request, 'content:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request, 1024);
  if ('error' in read) return read.error;
  const status = validateProposalStatus((read.input as { status?: unknown } | null)?.status);
  if (!status) return refuse('Unknown status.', 400);
  const { id } = await params;
  const before = await getProposal(id);
  if (!before) return gone();
  const refusal = status === 'sent' && before.status === 'draft' ? sendRefusal(before.data, before.locale) : null;
  if (refusal) return refuse(refusal, 409);
  const proposal = await setProposalStatus(id, status);
  if (!proposal) return refuse('The status was changed by someone else. Reload the page.', 409);
  await logProposal(request, auth.session.user.id, 'update_status', id, { refNo: proposal.refNo, status });
  const checklist = status === 'accepted' ? await startQuietly(startForProposal(id)) : null;
  return NextResponse.json({ proposal, checklistId: checklist?.id ?? null });
}

export async function DELETE(request: Request, { params }: Context) {
  const auth = await openProposals(request, 'content:delete');
  if ('error' in auth) return auth.error;
  const { id } = await params;
  if (!(await deleteProposal(id))) return gone();
  await logProposal(request, auth.session.user.id, 'delete', id, {});
  return NextResponse.json({ ok: true });
}
