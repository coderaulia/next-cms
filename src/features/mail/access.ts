import { NextResponse } from 'next/server';

import { assertAdminPermission } from '@/features/cms/adminAuth';
import { mailAvailable } from '@/services/mail';

import { mailError, mailErrors, type MailErrorCode } from './imap';
import { isFolderKey, type ReplyTo } from './types';

const noStore = { 'Cache-Control': 'no-store' };

export const answer = (data: object, status = 200) => NextResponse.json(data, { status, headers: noStore });

export function refuseMail(code: MailErrorCode) {
  const [status, message] = mailErrors[code];
  return answer({ error: code, message }, status);
}

export async function openMail(request: Request) {
  const auth = await assertAdminPermission(request, 'mail:manage');
  if ('error' in auth) {
    auth.error.headers.set('Cache-Control', 'no-store');
    return auth;
  }
  return mailAvailable() ? auth : { error: refuseMail('not_configured') };
}

/** Only the code of a mail error is answered or logged, never what the server said. */
export async function mailResponse(work: () => Promise<NextResponse>) {
  try {
    return await work();
  } catch (error) {
    const { code } = mailError(error);
    console.error('[mail]', code);
    return refuseMail(code);
  }
}

/** Which email is meant, or null. */
export function readAt(folder: unknown, uid: unknown, uidValidity: unknown): ReplyTo | null {
  const number = Number(uid);
  if (!isFolderKey(folder) || !Number.isInteger(number) || number <= 0 || number >= 2 ** 32) return null;
  return typeof uidValidity === 'string' && /^\d{1,20}$/.test(uidValidity) ? { folder, uid: number, uidValidity } : null;
}
