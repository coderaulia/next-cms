import { assertAdminPermission } from '@/features/cms/adminAuth';
import { listContactSubmissions } from '@/features/cms/contactSubmissionsStore';
import { leadDetails } from '@/features/privacy/store';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const result = await assertAdminPermission(request, 'content:read');
  if ('error' in result) return result.error;

  const [list, leads] = await Promise.all([listContactSubmissions(), leadDetails('contact').catch(() => null)]);
  const submissions = list.map((submission) => ({ ...submission, lead: leads?.get(submission.id) ?? null }));
  return NextResponse.json({ submissions });
}
