import type { InvitationLanguage } from '@/config/invitation-options';
import { wordsFor } from '@/content/invitationPage';

import type { InvitationEvent } from './types';

/** "Sabtu, 12 Juni 2027" or "Saturday, 12 June 2027" */
export function longDate(date: string, language: InvitationLanguage = 'id') {
  const parts = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('weekday')}, ${get('day')} ${get('month')} ${get('year')}`;
}

/** "08.00 sampai 10.00 WIB" or "08:00 to 10:00 WIB" */
export const clock = (time: string, language: InvitationLanguage) => (language === 'en' ? time : time.replace(':', '.'));
export const hours = (event: InvitationEvent, language: InvitationLanguage) =>
  `${clock(event.from, language)} ${wordsFor(language).to} ${clock(event.to, language)} ${event.zone}`;
