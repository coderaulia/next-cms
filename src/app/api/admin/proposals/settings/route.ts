import { NextResponse } from 'next/server';

import { getPages } from '@/features/cms/contentStore';
import { logProposal, openProposals, readInput, refuse } from '@/features/proposals/access';
import { serviceOptions } from '@/features/proposals/build';
import { getProposalSettings, saveProposalSettings } from '@/features/proposals/store';
import { validateProposalSettings } from '@/features/proposals/validators';

/** Our words and terms, with the plans that are on the service pages now. */
export async function GET(request: Request) {
  const auth = await openProposals(request, 'content:read');
  if ('error' in auth) return auth.error;
  const [settings, pages] = await Promise.all([getProposalSettings(), getPages()]);
  return NextResponse.json({ settings, services: serviceOptions(Object.values(pages)) });
}

export async function PUT(request: Request) {
  const auth = await openProposals(request, 'settings:edit');
  if ('error' in auth) return auth.error;
  const read = await readInput(request, 1024 * 1024);
  if ('error' in read) return read.error;
  const settings = validateProposalSettings(read.input);
  if (!settings) return refuse('Check the numbers: payments must be 100% together, and the texts not too long.', 400);
  await saveProposalSettings(settings);
  await logProposal(request, auth.session.user.id, 'update_settings', 'settings', {});
  return NextResponse.json({ settings });
}
