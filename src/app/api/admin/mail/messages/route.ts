import { answer, mailResponse, openMail, refuseMail } from '@/features/mail/access';
import { listMessages } from '@/features/mail/mailbox';
import { cleanText } from '@/features/mail/parse';
import { isFolderKey } from '@/features/mail/types';

export async function GET(request: Request) {
  const auth = await openMail(request);
  if ('error' in auth) return auth.error;
  const query = new URL(request.url).searchParams;
  const folder = query.get('folder') ?? 'inbox';
  const before = Number(query.get('before') ?? 0);
  if (!isFolderKey(folder) || !Number.isInteger(before) || before < 0) return refuseMail('not_found');
  return mailResponse(async () =>
    answer(await listMessages(folder, { search: cleanText(query.get('q'), 200), before, uidValidity: query.get('uidValidity') ?? '' }))
  );
}
