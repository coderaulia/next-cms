import { NextResponse } from 'next/server';

import { checkDomain, domainsFor } from '@/services/domainCheck';
import { assertRateLimit } from '@/services/requestSecurity';

export const dynamic = 'force-dynamic';

/** GET /api/domain-check?name=Toko Sinar: is tokosinar.com, .id or .co.id still free? */
export async function GET(request: Request) {
  const limited = await assertRateLimit(request, 'domain-check', 30, 60_000);
  if (limited) return limited;

  const domains = domainsFor(new URL(request.url).searchParams.get('name') ?? '');
  if (domains.length === 0) return NextResponse.json({ error: 'Invalid name.' }, { status: 400 });

  const results = await Promise.all(domains.map(checkDomain));
  return NextResponse.json({ results }, { headers: { 'Cache-Control': 'no-store' } });
}
