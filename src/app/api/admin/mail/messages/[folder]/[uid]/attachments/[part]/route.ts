import { Readable } from 'node:stream';

import { mailResponse, openMail, readAt, refuseMail } from '@/features/mail/access';
import { openAttachment } from '@/features/mail/mailbox';
import { contentDisposition } from '@/features/mail/parse';
import { NextResponse } from 'next/server';

type Context = { params: Promise<{ folder: string; uid: string; part: string }> };

export async function GET(request: Request, { params }: Context) {
  const auth = await openMail(request);
  if ('error' in auth) return auth.error;
  const { folder, uid, part } = await params;
  const at = readAt(folder, uid, new URL(request.url).searchParams.get('uidValidity'));
  if (!at || !/^\d{1,3}(\.\d{1,3}){0,20}$/.test(part)) return refuseMail('not_found');
  return mailResponse(async () => {
    const file = await openAttachment(at, part);
    // Always saved as a file, never opened as a page of this site.
    return new NextResponse(Readable.toWeb(file.stream) as ReadableStream, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': contentDisposition(file.name),
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': 'sandbox',
        'Cache-Control': 'no-store'
      }
    });
  });
}
