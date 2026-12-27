import { copyFor, defineCopy } from '@/i18n/pageCopy';

import { boothPart } from '../booth';
import { esc, invitationPage, lines, nameLines, noAlbum, ready, type Design } from '../page';
import { canvas, heading, partsOf, readableName, section } from '../parts';

const copy = defineCopy({
  en: {
    days: 'days', hours: 'hours', minutes: 'minutes to go', stories: 'Woven slowly', questions: 'Get to know us', tap: 'Tap to see the answer.',
    rsvp: 'We look forward to hearing from you', dress: 'The colours of the day', gifts: 'Wedding gifts', notes: 'Good to know', film: 'Our film',
    gallery: 'Gallery', booth: 'Moments from the day', end: 'Thank you', open: 'Open invitation'
  },
  id: {
    days: 'hari', hours: 'jam', minutes: 'menit lagi', stories: 'Dirangkai pelan-pelan', questions: 'Mengenal kami', tap: 'Ketuk untuk melihat jawabannya.',
    rsvp: 'Kami menunggu kabar Anda', dress: 'Warna hari itu', gifts: 'Tanda kasih', notes: 'Perlu diketahui', film: 'Film kami',
    gallery: 'Galeri', booth: 'Momen di hari bahagia', end: 'Terima kasih', open: 'Buka undangan'
  }
});

/** "Melati": pale green, and strings of jasmine as at a traditional wedding. The guest sweeps the curtain aside. */
export const renderMelati: Design = (invitation, guest, wishes, preview = null, album) => {
  const d = ready(invitation.data);
  const t = copyFor(copy, d.language);
  const p = partsOf('melati', d, guest, wishes, preview);
  const booth = boothPart({ ...invitation, data: d }, guest, preview, album ?? noAlbum);
  const names = (fits: number, vw: number, px: number, least: number) => {
    const [bride, one] = nameLines(d.bride.short, fits);
    const [groom, two] = nameLines(d.groom.short, fits);
    const html = `${bride}<br>&amp; ${groom}`;
    return `<h1 data-fit="${html.split('<br>').length}" style="${readableName(least, Math.max(one, two + 2), fits, vw, px)}">${html}</h1>`;
  };
  const when = `${p.date.day} ${p.date.month} ${p.date.year}`;
  const big = (name: string) => {
    const [html, length] = nameLines(name, 7);
    return `<h2 class="name" data-fit="${html.split('<br>').length}" style="${readableName(30, length, 7, 17, 66)}">${html}</h2>`;
  };

  const sections = [
    section('opening', `${canvas('ring')}<div class="in0">${names(8, 12.4, 48, 22)}<p class="soft">${p.date.weekday}, ${when}</p></div><p class="say">${p.welcome}</p>${p.verse}`, 'first'),
    p.ownPhoto(d.photo, 0) && section('photo', `${p.ownPhoto(d.photo, 0)}${canvas('swag')}`, 'main0'),
    section(
      'couple',
      `<div class="him">${p.portrait(d.bride, 1)}${big(d.bride.short)}<b>${esc(d.bride.full)}</b><p class="soft">${lines(d.bride.parents)}</p></div><div class="him r">${p.portrait(d.groom, 2)}${big(d.groom.short)}<b>${esc(d.groom.full)}</b><p class="soft">${lines(d.groom.parents)}</p></div>`,
      'pair'
    ),
    section('events', `<div class="big"><b>${p.date.day}</b><span data-fit="2">${p.date.weekday}<br>${p.date.month} ${p.date.year}</span></div>${p.events}`, 'day'),
    p.ahead && section('count', `<div class="left">${[['d', t.days], ['h', t.hours], ['m', t.minutes]].map(([k, label]) => `<div><b data-cd="${k}">0</b><span>${label}</span></div>`).join('')}</div>`, 'day count0'),
    p.stories && section('stories', `${canvas('way')}${heading(t.stories)}${p.stories}`, 'way'),
    p.questions && section('questions', `${heading(t.questions)}<p class="soft">${t.tap}</p>${p.questions}`),
    section('rsvp', `${canvas('hem')}${heading(t.rsvp)}${p.rsvp}`, 'green'),
    p.dress && section('dress', `${heading(t.dress)}${p.dress}`),
    p.gifts && section('gifts', `${heading(t.gifts)}${p.gifts}`),
    p.notes && section('notes', `${heading(t.notes)}${p.notes}`),
    p.film && section('links', `${heading(t.film)}${p.film}`),
    p.gallery && section('gallery', `${heading(t.gallery)}${p.gallery}`, 'gal0'),
    booth && section('booth', `${heading(t.booth)}${booth}`),
    section('end', `<img src="/invitations/melati/f1.webp" alt="">${heading(t.end)}${p.thanks}<p>${esc(d.bride.short)} &amp; ${esc(d.groom.short)}</p><p class="by">${p.w.madeBy}</p>`, 'end')
  ];
  const gate = `<div class="gate"><div class="mid">${names(7.5, 17, 66, 30)}<p class="soft">${when}${d.city ? `, ${esc(d.city)}` : ''}</p></div><canvas aria-hidden="true"></canvas><div class="to"><p class="soft">${p.w.forGuest}</p>${p.who}<button class="btn" type="button" data-open>${t.open}</button></div></div>`;
  return invitationPage({ design: 'melati', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'melati.js'], opening: 2100 });
};
