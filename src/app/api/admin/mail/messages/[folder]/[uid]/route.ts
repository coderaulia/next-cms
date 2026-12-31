import { answer, mailResponse, openMail, readAt, refuseMail } from '@/features/mail/access';
import { leadByEmail } from '@/features/mail/lead';
import { actionAllowed, actOnMessage, readMessage } from '@/features/mail/mailbox';
import type { MessageAction } from '@/features/mail/types';
import { readJsonWithLimit } from '@/services/requestSecurity';

type Context = { params: Promise<{ folder: string; uid: string }> };

/** Only reads. Marking as read is a POST, which other websites cannot make a browser send. */
export async function GET(request: Request, { params }: Context) {
  const auth = await openMail(request);
  if ('error' in auth) return auth.error;
  const { folder, uid } = await params;
  const at = readAt(folder, uid, new URL(request.url).searchParams.get('uidValidity'));
  if (!at) return refuseMail('not_found');
  return mailResponse(async () => {
    const message = await readMessage(at);
    return answer({ message: { ...message, lead: await leadByEmail(message.leadAddress) } });
  });
}

const actions: MessageAction[] = ['read', 'unread', 'archive', 'delete', 'inbox'];

export async function POST(request: Request, { params }: Context) {
  const auth = await openMail(request);
  if ('error' in auth) return auth.error;
  const body = await readJsonWithLimit(request, 1024);
  if (!body.ok) return body.response;
  const input = (body.value ?? {}) as { action?: unknown; uidValidity?: unknown };
  const action = actions.find((name) => name === input.action);
  const { folder, uid } = await params;
  const at = readAt(folder, uid, input.uidValidity);
  if (!at || !action || !actionAllowed(at.folder, action)) return refuseMail('not_found');
  return mailResponse(async () => {
    await actOnMessage(at, action);
    return answer({ ok: true });
  });
}
