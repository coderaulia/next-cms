import { describe, expect, it } from 'vitest';

import { editorCopy } from '@/content/invitationEditor';
import { guestRows, guestWidths } from '@/features/invitations/guestSheet';
import type { InvitationGuest } from '@/features/invitations/types';

const guest = (more: Partial<InvitationGuest>): InvitationGuest => ({
  id: '1', invitationId: 'i', key: 'k1', name: 'Tamu Satu', seats: 2, groupName: 'Kantor', phone: '', sentAt: null, openedAt: null,
  reply: null, coming: 0, repliedAt: null, wish: '', wishHidden: false, arrivedAt: null, arrived: 0, createdAt: '2027-01-01T00:00:00.000Z', ...more
});
const at = '2027-06-12T03:00:00.000Z';

describe('guest sheet', () => {
  const words = editorCopy.en.guests.sheet;
  const rows = guestRows(
    [
      guest({ phone: '6281200000000', sentAt: at, repliedAt: at, coming: 2, arrivedAt: at, arrived: 1, wish: '=1+1' }),
      guest({ id: '2', key: 'k2', seats: 3, repliedAt: at }),
      guest({ id: '3', key: 'k3', seats: 1 })
    ],
    words, 'en', 'https://example.com'
  );

  it('has a cell for every heading', () => {
    expect(rows[0]).toEqual(words.head);
    expect(rows[1]).toHaveLength(words.head.length);
    expect(guestWidths).toHaveLength(words.head.length);
    expect(editorCopy.id.guests.sheet.head).toHaveLength(words.head.length);
  });

  it('writes the phone as text with +, readable dates, answers and links', () => {
    expect(rows[1][3]).toBe('+6281200000000');
    expect(rows[1][4]).toContain('2027');
    expect(rows[1][8]).toBe('=1+1');
    expect(rows[1][11]).toBe('https://example.com/inv/k1');
    expect([rows[1][6], rows[2][6], rows[3][6]]).toEqual(['Coming', 'Not coming', 'No answer yet']);
    expect([rows[2][7], rows[3][7]]).toEqual([0, '']);
  });

  it('ends with an empty row and the totals', () => {
    expect(rows[4]).toEqual([]);
    expect(rows.slice(5).map((row) => row[2])).toEqual([3, 6, 2, 1, 1, 1]);
  });
});
