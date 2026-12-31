import { logAdminAuditEvent } from '@/features/cms/adminAuth';
import { answer, mailResponse, openMail } from '@/features/mail/access';
import { sendOnce } from '@/features/mail/mailbox';
import { validateOutgoing } from '@/features/mail/parse';
import { assertRateLimit, readJsonWithLimit } from '@/services/requestSecurity';

export async function POST(request: Request) {
  const auth = await openMail(request);
  if ('error' in auth) return auth.error;
  const userId = auth.session.user.id;
  const limited = await assertRateLimit(request, `mail-send:${userId}`, 60, 3_600_000);
  if (limited) return limited;
  // 100 KB of text is more in JSON, where some characters are written out.
  const body = await readJsonWithLimit(request, 256 * 1024);
  if (!body.ok) return body.response;
  const mail = validateOutgoing(body.value);
  if (typeof mail === 'string') return answer({ error: 'invalid', message: mail }, 400);
  return mailResponse(async () => {
    const result = await sendOnce(userId, mail);
    await logAdminAuditEvent(request, {
      action: 'mail.send',
      entityType: 'mail',
      userId,
      metadata: { reply: Boolean(mail.reply), recipients: mail.to.length + mail.cc.length }
    }).catch(() => undefined);
    return answer(result);
  });
}
