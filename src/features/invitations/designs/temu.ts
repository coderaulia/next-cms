import { copyFor, defineCopy } from '@/i18n/pageCopy';

import { boothPart } from '../booth';
import { esc, invitationPage, lines, nameLines, noAlbum, ready, type Design } from '../page';
import { heading, partsOf, readableName, section } from '../parts';

const copy = defineCopy({
  en: {
    stories: 'Once far apart.', days: 'days to go', questions: 'Say hello first', rsvp: 'Can you come?', dress: 'Wear these colours', gifts: 'Gifts',
    notes: 'Before you come', film: 'Our film', gallery: 'Our photos', booth: 'Take a photo with us', end: 'Thank you', meet: 'Bring the two together,', open: 'Open'
  },
  id: {
    stories: 'Dulu jauh.', days: 'hari lagi', questions: 'Kenalan dulu', rsvp: 'Bisa datang?', dress: 'Pakai warna ini', gifts: 'Kado',
    notes: 'Sebelum datang', film: 'Film kami', gallery: 'Foto-foto kami', booth: 'Foto bareng, yuk', end: 'Terima kasih', meet: 'Pertemukan keduanya,', open: 'Buka'
  }
});

/** "Temu": two circles, one for each of the couple. The guest brings them together and the date appears where they meet. */
export const renderTemu: Design = (invitation, guest, wishes, preview = null, album) => {
  const d = ready(invitation.data);
  const t = copyFor(copy, d.language);
  const p = partsOf('temu', d, guest, wishes, preview);
  const booth = boothPart({ ...invitation, data: d }, guest, preview, album ?? noAlbum);
  const [bride, groom] = [d.bride.short, d.groom.short];
  const named = (tag: string, name: string, fits: number, vw: number, px: number, least: number, cls = '') => {
    const [html, length] = nameLines(name, fits);
    return `<${tag} class="${cls}" data-fit="${html.split('<br>').length}" style="${readableName(least, length, fits, vw, px)}">${html}</${tag}>`;
  };
  const short = d.events[0].date.split('-').reverse().map((part) => part.slice(-2)).join('.');
  const person = (who: typeof d.bride, n: number, side: string) =>
    `<div class="who ${side}">${p.portrait(who, n)}${named('h2', who.short, 8, 16, 62, 28)}<b>${esc(who.full)}</b><p class="soft">${lines(who.parents)}</p></div>`;
  // Two small circles mark each moment of the story: a little apart at first, the closest at the last.
  let moment = 0;
  const stories = p.stories.replace(/<li>/g, () => `<li style="--g:${d.stories.length < 2 ? 6 : Math.round(17 - (12 * moment++) / (d.stories.length - 1))}px">`);

  const sections = [
    section('opening', `<div class="c still"></div><div class="c b still"></div>${named('h1', bride, 8.5, 16, 62, 28, 'n1 still')}<p class="dt still">${p.date.day} ${p.date.month} ${p.date.year}${d.city ? `<br>${esc(d.city)}` : ''}</p>${named('h1', groom, 8.5, 16, 62, 28, 'n2 still')}`, 'first'),
    section('welcome', `<p class="say">${p.welcome}</p>${p.verse}`, 'top0'),
    p.ownPhoto(d.photo, 2) && section('photo', p.ownPhoto(d.photo, 2), 'main0'),
    section('couple', `${person(d.bride, 0, 'l')}${person(d.groom, 1, 'r')}`, 'pair'),
    p.stories && section('stories', `${heading(t.stories)}${stories}`, 'sto'),
    p.ahead && section('count', `${heading(`<b data-cd="d">0</b> ${t.days}`)}<canvas data-gap="now" aria-hidden="true"></canvas>`, 'gap'),
    section('events', `${heading(`${p.date.weekday},<br>${p.date.day} ${p.date.month}`)}${p.events}`, 'day'),
    p.questions && section('questions', `${heading(t.questions)}${p.questions}`),
    section('rsvp', `${heading(t.rsvp)}${p.rsvp}`, 'ans'),
    p.dress && section('dress', `${heading(t.dress)}${p.dress}`),
    p.gifts && section('gifts', `${heading(t.gifts)}${p.gifts}`),
    p.notes && section('notes', `${heading(t.notes)}${p.notes}`),
    p.film && section('links', `${heading(t.film)}${p.film}`),
    p.gallery && section('gallery', `${heading(t.gallery)}${p.gallery}`, 'gal0'),
    booth && section('booth', `${heading(t.booth)}${booth}`),
    section('end', `<div class="c"></div><div class="c b"></div><div class="tx">${heading(t.end)}<p>${esc(bride)} &amp; ${esc(groom)}</p></div>`, 'end'),
    section('by', `${p.thanks}<p class="by">${p.w.madeBy}</p>`, 'by0')
  ];
  const circle = (name: string, cls: string) => `<div class="c ${cls}">${named('span', name, 7.5, 10.5, 40, 24)}</div>`;
  const gate = `<div class="gate">${circle(bride, '')}${circle(groom, 'b')}<div class="lens">${short}</div><div class="to"><div><p class="soft">${t.meet}</p>${p.who}</div><button class="btn" type="button" data-open>${t.open}</button></div></div>`;
  return invitationPage({ design: 'temu', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'temu.js'], opening: 2500 });
};
