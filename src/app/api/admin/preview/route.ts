import { draftMode } from 'next/headers';
import { NextResponse } from 'next/server';

import { assertAdminPermission } from '@/features/cms/adminAuth';
import { env } from '@/services/env';

function sanitizePath(value: string | null) {
  const home = new URL('/', env.siteUrl);
  const candidate = (value ?? '').trim();
  if (!candidate.startsWith('/')) return home;
  // Compared after reading it as a browser does: "/\\other.site" also leads away.
  const target = URL.canParse(candidate, home) ? new URL(candidate, home) : home;
  return target.origin === home.origin ? target : home;
}

export async function GET(request: Request) {
  const auth = await assertAdminPermission(request, 'content:edit');
  if ('error' in auth) return auth.error;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const session = auth.session;

  const { searchParams } = new URL(request.url);
  const redirectTo = sanitizePath(searchParams.get('path'));
  const action = searchParams.get('action') === 'disable' ? 'disable' : 'enable';

  const draft = await draftMode();
  if (action === 'disable') {
    draft.disable();
  } else {
    draft.enable();
  }

  return NextResponse.redirect(redirectTo);
}
