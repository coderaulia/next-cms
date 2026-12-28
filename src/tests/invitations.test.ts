import { existsSync } from 'node:fs';

import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { readGuestList } from '@/features/invitations/guestList';
import { isKey, newKey } from '@/features/invitations/keys';
import { fillMessage, greetings, inLanguage, messageFor, readyMessage } from '@/content/invitationEditor';
import { invitationDesignIds, invitationDesigns, isRendaLook } from '@/config/invitation-designs';
import { calendarLink, longDate, startsAt } from '@/features/invitations/page';
import { renderInvitation } from '@/features/invitations/render';
import { isOnline, lastDayOnline, takesReplies } from '@/features/invitations/store';
import { emptyInvitation, type Invitation, type InvitationData } from '@/features/invitations/types';
import { invitationProblems, liveRefusal, normalizePhone, safeLink, sameWedding, validateRegistration, validateGuests, validateInvitation, validateReply } from '@/features/invitations/validators';
import { proxy } from '@/proxy';

const event = { title: 'Akad Nikah', date: '2027-06-12', from: '08:00', to: '10:00', zone: 'WIB' as const, place: 'Masjid', address: 'Bandung', map: '' };
const data: InvitationData = {
  ...emptyInvitation,
  bride: { short: 'Alisha', full: 'Alisha Putri', parents: '', photo: '' },
  groom: { short: 'Rayhan', full: 'Rayhan Akbar', parents: '', photo: '' },
  events: [event]
};
const invitation: Invitation = { id: 'i', title: 'Alisha & Rayhan', status: 'live', customerId: null, plan: 'essential', onlineUntil: '', orderedAt: null, publishedAt: null, doorKey: newKey(), data, createdAt: '', updatedAt: '' };
const guest = { key: newKey(), name: 'Bapak Budi', seats: 4, groupName: 'Keluarga', reply: null, coming: 0, wish: '', arrivedAt: null };

describe('guest links', () => {
  it('uses long random keys that say nothing about the guest', () => {
    const keys = new Set(Array.from({ length: 2000 }, newKey));
    expect(keys.size).toBe(2000);
    for (const key of keys) expect(isKey(key)).toBe(true);
    for (const bad of ['', 'budi', `${newKey()}a`, newKey().slice(1), `${newKey().slice(1)}/`, "' or 1=1 --"]) expect(isKey(bad)).toBe(false);
  });

  it('keeps the address out of search engines, caches and other sites', () => {
    const response = proxy(new NextRequest(`https://example.com/inv/${guest.key}`));
    expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(response.headers.get('Referrer-Policy')).toBe('same-origin');
    expect(response.headers.get('Permissions-Policy')).toBe('camera=(self), microphone=(), geolocation=(), payment=(), usb=()');
    expect(proxy(new NextRequest('https://example.com/id/about')).headers.get('Permissions-Policy')).toContain('camera=()');
    // Only the examples may be shown in a frame, and only on our own pages.
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");
    for (const path of ['/inv/contoh', '/inv/contoh/melati']) {
      const example = proxy(new NextRequest(`https://example.com${path}`)).headers;
      expect(example.get('X-Frame-Options')).toBe('SAMEORIGIN');
      expect(example.get('Content-Security-Policy')).toContain("frame-ancestors 'self'");
    }
    expect(response.headers.get('location')).toBeNull();
    expect(proxy(new NextRequest(`https://example.com/inv/pintu/${guest.key}`)).headers.get('Permissions-Policy')).toContain('camera=(self)');
  });
});

describe('answers', () => {
  it('needs at least one person for yes, and none for no', () => {
    expect(validateReply({ yes: true, coming: 2, wish: ' Selamat ' })).toEqual({ yes: true, coming: 2, wish: 'Selamat' });
    expect(validateReply({ yes: false, coming: 3, wish: '' })?.coming).toBe(0);
    for (const bad of [null, {}, { yes: true, coming: 0, wish: '' }, { yes: true, coming: 1.5, wish: '' }, { yes: true, coming: 21, wish: '' }, { yes: true, coming: 1, wish: 'x'.repeat(501) }]) {
      expect(validateReply(bad)).toBeNull();
    }
  });

  it('closes at the end of the day where the wedding is', () => {
    const until = { ...data, replyUntil: '2027-06-01' };
    expect(takesReplies(until, new Date('2027-06-01T16:59:00Z'))).toBe(true);
    expect(takesReplies(until, new Date('2027-06-01T17:01:00Z'))).toBe(false);
    const east = { ...until, events: [{ ...event, zone: 'WIT' as const }] };
    expect(takesReplies(east, new Date('2027-06-01T15:01:00Z'))).toBe(false);
    expect(isOnline({ ...invitation, status: 'draft' })).toBe(false);
    expect(isOnline({ ...invitation, onlineUntil: '2027-07-01' }, new Date('2027-07-02T12:00:00Z'))).toBe(false);
  });
});

describe('guest lists', () => {
  it('reads lines typed by hand and rows copied from a sheet', () => {
    expect(readGuestList('Nama, Kursi\nBapak Budi & Keluarga, 4, 0812 3456 7890, Keluarga\n\nSari').guests).toEqual([
      { name: 'Bapak Budi & Keluarga', seats: 4, phone: '0812 3456 7890', groupName: 'Keluarga' },
      { name: 'Sari', seats: 1, phone: '', groupName: '' }
    ]);
    expect(readGuestList('Budi, S.E.\t2\t\tKantor').guests[0]).toEqual({ name: 'Budi, S.E.', seats: 2, phone: '', groupName: 'Kantor' });
    expect(readGuestList('Budi, S.E., 2').problems).toHaveLength(1);
    expect(readGuestList('Budi, 0').problems).toHaveLength(1);
  });

  it('turns local phone numbers into WhatsApp ones', () => {
    expect(['0812-3456 7890', '+62 812 3456 7890', '81234567890'].map(normalizePhone)).toEqual(Array(3).fill('6281234567890'));
    expect(normalizePhone('-')).toBe('');
    expect(validateGuests([{ name: 'A', seats: 21 }])).toBeNull();
  });
});

describe('the invitation', () => {
  it('refuses links and dates that are not what they say', () => {
    expect(validateInvitation(data)).not.toBeNull();
    for (const photo of ["https://a.b/x.jpg');}", 'javascript:alert(1)', '//evil.example/x.jpg', 'http://a.b/x.jpg']) {
      expect(validateInvitation({ ...data, photo })).toBeNull();
    }
    expect(validateInvitation({ ...data, events: [{ ...event, date: '2027-02-30' }] })).toBeNull();
    expect(invitationProblems(data)).toEqual([]);
    expect(invitationProblems({ ...data, events: [] })).toEqual(['event']);
    // Half a link can be saved while typing, but it is not published or put on the page.
    const film = { ...data, film: 'javascript:alert(1)' };
    expect(invitationProblems(film)).toEqual(['film']);
    expect(renderInvitation({ ...invitation, data: film }, guest, [])).not.toContain('javascript:');
  });

  it.each(invitationDesignIds)('writes everything people typed as text in %s', (design) => {
    const evil = '<img src=x onerror=alert(1)>"\'';
    const page = renderInvitation(
      {
        ...invitation,
        data: {
          ...data, design,
          bride: { short: evil, full: evil, parents: evil, photo: '' }, city: evil, welcome: `{tamu} ${evil}`, verse: evil, verseSource: evil,
          events: [{ ...event, title: evil, place: evil, address: evil }],
          stories: [{ year: evil, title: evil, text: evil, photo: '' }], questions: [{ question: evil, answer: evil }],
          dressText: evil, dressNote: evil, giftText: evil, gifts: [{ bank: evil, number: evil, name: evil }],
          notes: [{ title: evil, text: evil }], thanks: evil
        }
      },
      { ...guest, name: `$& ${evil}</script>`, wish: `</textarea>${evil}` },
      [{ name: evil, text: evil }]
    );
    expect(page).not.toContain('<img src=x');
    expect(page).not.toContain('</textarea>&lt;/textarea>');
    // The settings, the shared files (codes, music, page, photobooth) and those of the design itself; nothing a guest or couple added.
    expect(page.match(/<\/script>/g)).toHaveLength(isRendaLook(design) ? 5 : 7);
    expect(page).toContain('$&amp; &lt;img');
  });

  it('leaves out empty sections and shows filled ones', () => {
    const page = renderInvitation(invitation, guest, []);
    for (const title of ['Kisah Kami', 'Galeri', 'Hadiah', 'Film Pranikah', 'Perlu Diketahui', 'Warna Pakaian']) expect(page).not.toContain(title);
    expect(page).toContain('Undangan ini berlaku untuk 4 orang');
    expect(renderInvitation({ ...invitation, data: { ...data, gallery: ['/a.jpg', '/b.jpg'] } }, guest, [])).toContain('Galeri');
  });

  it.each(['melati', 'truntum', 'temu'] as const)('shows guests of %s no empty photo frames, and the couple where photos go', (design) => {
    const plain = { ...invitation, data: { ...data, design } };
    const own = renderInvitation(plain, guest, []);
    for (const empty of ['Foto Anda', 'data-part="gallery"', 'data-part="photo"', 'data-part="dress"', 'data-part="gifts"', 'data-part="stories"']) expect(own).not.toContain(empty);
    expect(own).toContain('Undangan ini berlaku untuk 4 orang');
    const editing = renderInvitation(plain, guest, [], 'open');
    expect(editing).toContain('Foto Anda');
    expect(editing).toContain('data-part="gallery"');
    const full = renderInvitation({ ...invitation, data: { ...data, design, photo: '/a.jpg', gallery: ['/b.jpg'], dressText: 'Batik' } }, guest, []);
    expect(full).toContain('data-part="dress"');
    // The gallery and the photobooth are the last parts before the thanks.
    const order = [...full.matchAll(/data-part="(\w+)"/g)].map((part) => part[1]).filter((part) => part !== 'by');
    expect(order.slice(-3)).toEqual(['gallery', 'booth', 'end']);
  });

  it('has the files of every design', () => {
    // Temu is no longer offered, but the invitations that have it still need it.
    expect([...invitationDesigns.map(({ id }) => id), 'temu'].sort()).toEqual([...invitationDesignIds].sort());
    for (const id of invitationDesignIds) {
      expect(validateInvitation({ ...data, design: id })).not.toBeNull();
      const page = renderInvitation({ ...invitation, data: { ...data, design: id } }, guest, [], 'open');
      const files = [...page.matchAll(/\/invitations\/[\w/.-]+\.\w+/g)].map(([file]) => file);
      for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
    }
    expect(validateInvitation({ ...data, design: 'lain' })).toBeNull();
  });

  it('gives the right moment in every time zone, also past midnight', () => {
    expect(longDate('2027-06-12')).toBe('Sabtu, 12 Juni 2027');
    expect(startsAt({ ...event, zone: 'WITA' })).toBe('2027-06-12T08:00:00+08:00');
    const link = new URL(calendarLink({ ...event, zone: 'WITA', from: '19:00', to: '00:30' }, 'A & B'));
    expect(link.searchParams.get('dates')).toBe('20270612T190000/20270613T003000');
    expect(link.searchParams.get('ctz')).toBe('Asia/Makassar');
  });
});

describe('customers', () => {
  it('keeps an invitation online as long as the package says', () => {
    const on = (date: string, plan: Invitation['plan']) => lastDayOnline({ plan, onlineUntil: '', data: { ...data, events: [{ ...event, date }] } });
    expect(on('2027-06-12', 'mini')).toBe('2027-07-12');
    expect(on('2027-01-31', 'mini')).toBe('2027-02-28');
    expect(on('2027-12-05', 'celebration')).toBe('2028-12-05');
    expect(on('2027-06-12', 'signature')).toBe('');
  });

  it('only opens links to services we know', () => {
    expect(safeLink('https://maps.app.goo.gl/abc', 'map')).toBe('https://maps.app.goo.gl/abc');
    expect(safeLink('https://www.google.com/maps/place/x', 'map')).not.toBe('');
    for (const bad of ['javascript:alert(1)', 'http://youtu.be/a', 'https://youtube.com.evil.io/a', 'https://evil.io/youtube.com', 'https://youtube.com@evil.io/']) {
      expect(safeLink(bad, 'film')).toBe('');
    }
    expect(safeLink('https://www.google.com/url?q=https://evil.io', 'map')).toBe('');
  });

  it('lets an admin publish an unfinished invitation, but not without a date', () => {
    const draft = { status: 'draft' as const, data };
    const unfinished = { ...data, welcome: '', events: [{ ...event, place: '' }] };
    const undated = { ...data, events: [{ ...event, date: '' }] };
    expect(liveRefusal(draft, data, false)).toBeNull();
    expect(liveRefusal(draft, unfinished, false)).toBe('incomplete');
    expect(liveRefusal(draft, unfinished, true)).toBeNull();
    expect(liveRefusal(draft, undated, true)).toBe('date');
    // Online with these gaps: it can still be edited, but nothing more may go missing.
    const live = { status: 'live' as const, data: unfinished };
    expect(liveRefusal(live, { ...unfinished, thanks: 'Halo' }, false)).toBeNull();
    expect(liveRefusal(live, { ...unfinished, film: 'https://evil.io' }, false)).toBe('incomplete');
    expect(liveRefusal(live, { ...unfinished, events: undated.events }, false)).toBe('incomplete');
  });

  it('is for one wedding: names and days are fixed, the rest is not', () => {
    expect(sameWedding(data, { ...data, welcome: 'Halo', events: [{ ...event, place: 'Gedung', from: '09:00' }] })).toBe(true);
    expect(sameWedding(data, { ...data, events: [{ ...event, date: '2027-06-13' }] })).toBe(false);
    expect(sameWedding(data, { ...data, bride: { ...data.bride, short: 'Sari' } })).toBe(false);
  });

  it('checks a registration', () => {
    const good = { name: 'Sari', email: ' Sari@Contoh.id ', phone: '0812-3456-7890', password: 'rahasia123', agree: true };
    expect(validateRegistration(good)).toMatchObject({ email: 'sari@contoh.id', phone: '6281234567890' });
    for (const bad of [{ email: 'sari' }, { phone: '12' }, { password: 'pendek' }, { name: ' ' }]) expect(validateRegistration({ ...good, ...bad })).toBeNull();
  });
});

describe('the WhatsApp message', () => {
  const event = { title: 'Akad Nikah', date: '2027-03-27', from: '08:00', to: '10:00', zone: 'WIB' as const, place: 'Aroem Resto', address: 'Bekasi', map: '' };
  const wedding = { ...emptyInvitation, bride: { ...emptyInvitation.bride, short: 'Tantry' }, groom: { ...emptyInvitation.groom, short: 'Aul' }, events: [event, { ...event, title: 'Resepsi', from: '11:00', to: '14:00' }] };

  it('fills in the guest, the link and every event with date, time and place', () => {
    const text = fillMessage(messageFor(wedding), wedding, 'Andi & Pasangan $&', 'https://x.id/inv/k');
    for (const part of ['*Andi & Pasangan $&*', 'https://x.id/inv/k', '*Tantry & Aul*', '*Akad Nikah*\nHari, tanggal: Sabtu, 27 Maret 2027\nWaktu: 08.00 sampai 10.00 WIB\nTempat: Aroem Resto\nBekasi', '*Resepsi*', 'Assalamu’alaikum', 'Wassalamu’alaikum']) {
      expect(text).toContain(part);
    }
    expect(text).not.toMatch(/[{}]/);
    expect(fillMessage('{tanggal}, {waktu}, {tempat} {lain}', wedding, 'A', 'L')).toBe('Sabtu, 27 Maret 2027, 08.00 sampai 10.00 WIB, Aroem Resto, Bekasi {lain}');
  });

  it('follows the greeting and the language, and keeps what the couple wrote', () => {
    const general = { ...wedding, welcome: greetings.id.general.welcome };
    expect(messageFor(general)).toBe(readyMessage('id', 'general'));
    // Their own greeting with the Bible verse: the message must not become an Islamic one.
    expect(messageFor({ ...wedding, ...greetings.id.christian, welcome: 'Halo {tamu}' })).toBe(readyMessage('id', 'christian'));
    expect(messageFor(inLanguage(general, 'en'))).toBe(readyMessage('en', 'general'));
    expect(inLanguage({ ...wedding, message: readyMessage('id', 'christian') }, 'en').message).toBe(readyMessage('en', 'christian'));
    expect(messageFor(inLanguage({ ...wedding, message: 'Halo {tamu} {link}' }, 'en'))).toBe('Halo {tamu} {link}');
  });
});
