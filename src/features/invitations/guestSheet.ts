import type { EditorCopy } from '@/content/invitationEditor';
import type { Cell } from '@/lib/xlsx';

import type { InvitationGuest } from './types';

/** Column widths in characters, in the order of the headings. */
export const guestWidths = [30, 16, 13, 18, 20, 20, 16, 14, 40, 20, 14, 48];

/** The guest list as a sheet: headings, one row per guest, an empty row and the totals. */
export function guestRows(guests: InvitationGuest[], words: EditorCopy['guests']['sheet'], locale: string, origin: string): Cell[][] {
  // In the time of whoever downloads it.
  const format = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  const when = (at: string | null) => (at ? format.format(new Date(at)) : '');
  const rows = guests.map((guest): Cell[] => [
    guest.name, guest.groupName, guest.seats,
    // Text, so that a spreadsheet does not turn a number into 6.28E+12.
    guest.phone ? `+${guest.phone.replace(/^\+/, '')}` : '',
    when(guest.sentAt), when(guest.openedAt),
    words.answer[guest.repliedAt ? (guest.coming > 0 ? 'coming' : 'declined') : 'none'],
    guest.repliedAt ? guest.coming : '', guest.wish, when(guest.arrivedAt), guest.arrivedAt ? guest.arrived : '',
    `${origin}/inv/${guest.key}`
  ]);
  const sum = (pick: (guest: InvitationGuest) => number) => guests.reduce((all, guest) => all + pick(guest), 0);
  const totals = {
    guests: guests.length,
    seats: sum((guest) => guest.seats),
    coming: sum((guest) => guest.coming),
    declined: sum((guest) => (guest.repliedAt && !guest.coming ? 1 : 0)),
    none: sum((guest) => (guest.repliedAt ? 0 : 1)),
    arrived: sum((guest) => guest.arrived)
  };
  // The number stands under "seats", next to a label that has room in the first column.
  return [words.head, ...rows, [], ...(Object.keys(totals) as (keyof typeof totals)[]).map((key) => [words.totals[key], '', totals[key]])];
}
