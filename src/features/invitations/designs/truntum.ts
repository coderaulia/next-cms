import { copyFor, defineCopy } from '@/i18n/pageCopy';

import { boothPart } from '../booth';
import { esc, invitationPage, lines, nameLines, noAlbum, ready, type Design } from '../page';
import { canvas, heading, partsOf, readableName, section } from '../parts';

const copy = defineCopy({
  en: {
    and: 'and', meaning: 'Truntum is a batik motif that parents wear on the wedding day of their child. It means to guide.',
    stars: 'stars to go', everyDay: 'Every day one star opens. The cloth is complete on our wedding day.', stories: 'Growing again,<br>and again',
    questions: 'Get to know us', tap: 'Tap to see the answer.', rsvp: 'We look forward to hearing from you', dress: 'What to wear', gifts: 'Wedding gifts',
    notes: 'Good to know', film: 'Our film', gallery: 'Gallery', booth: 'Frames to remember', end: 'Thank you', top: 'Wedding invitation', open: 'Open invitation'
  },
  id: {
    and: 'dan', meaning: 'Truntum, motif batik yang dikenakan orang tua di hari pernikahan anaknya. Maknanya menuntun.',
    stars: 'bintang lagi', everyDay: 'Setiap hari, satu bintang mekar. Kainnya selesai di hari pernikahan kami.', stories: 'Tumbuh lagi,<br>tumbuh terus',
    questions: 'Mengenal kami', tap: 'Ketuk untuk melihat jawabannya.', rsvp: 'Kami menunggu kabar Anda', dress: 'Busana', gifts: 'Tanda kasih',
    notes: 'Perlu diketahui', film: 'Film kami', gallery: 'Galeri', booth: 'Bingkai kenangan', end: 'Terima kasih', top: 'Undangan pernikahan', open: 'Buka undangan'
  }
});

/** "Truntum": indigo cloth with the batik star that parents wear at the wedding of their child. One star opens and fills it. */
export const renderTruntum: Design = (invitation, guest, wishes, preview = null, album) => {
  const d = ready(invitation.data);
  const t = copyFor(copy, d.language);
  const p = partsOf('truntum', d, guest, wishes, preview);
  const booth = boothPart({ ...invitation, data: d }, guest, preview, album ?? noAlbum);
  const [bride, one] = nameLines(d.bride.short, 6.5);
  const [groom, two] = nameLines(d.groom.short, 6.5);
  // The small "and" between the names counts as one more line.
  const names = `<h1 data-fit="${`${bride}<br>${groom}`.split('<br>').length + 1}" style="${readableName(28, Math.max(one, two), 6.5, 16.5, 64)}">${bride}<i>${t.and}</i>${groom}</h1>`;
  const person = (who: typeof d.bride, n: number) => {
    const [html, length] = nameLines(who.short, 10);
    return `<div>${p.portrait(who, n, 'arch')}<h2 data-fit="${html.split('<br>').length}" style="${readableName(26, length, 10, 14, 54)}">${html}</h2><b>${esc(who.full)}</b><p class="soft">${lines(who.parents)}</p></div>`;
  };
  const star = (open: number) => `<canvas data-star="${open.toFixed(2)}" aria-hidden="true"></canvas>`;

  // Each moment of the timeline has its star, a little further open than the one before.
  let moment = 0;
  const stories = p.stories.replace(/<li>/g, () => `<li>${star(0.55 + (0.45 * ++moment) / d.stories.length)}`);

  const sections = [
    section('opening', `${canvas('cloth', 'still')}<div class="still">${names}</div>`, 'first'),
    section('welcome', `<p class="say">${p.welcome}</p>${p.verse}<div class="mean">${star(1)}<p>${t.meaning}</p></div>`, 'top0'),
    p.ownPhoto(d.photo, 0) && section('photo', p.ownPhoto(d.photo, 0), 'main0'),
    section('couple', `${person(d.bride, 0)}${person(d.groom, 1)}`, 'two'),
    p.ahead && section('count', `${heading(`${d.language === 'id' ? 'Tinggal ' : ''}<b data-cd="d">0</b><br>${t.stars}`)}${canvas('year')}<p class="soft">${t.everyDay}</p>`, 'year'),
    section('events', `${heading(`${p.date.weekday},<br>${p.date.day} ${p.date.month} ${p.date.year}`)}${p.events}`, 'light'),
    p.stories && section('stories', `${heading(t.stories)}${stories}`, 'sky'),
    p.questions && section('questions', `${heading(t.questions)}<p class="soft">${t.tap}</p>${p.questions}`),
    section('rsvp', `${heading(t.rsvp)}${p.rsvp}`, 'ans'),
    p.dress && section('dress', `${heading(t.dress)}${p.dress}`),
    p.gifts && section('gifts', `${heading(t.gifts)}${p.gifts}`),
    p.notes && section('notes', `${heading(t.notes)}${p.notes}`),
    p.film && section('links', `${heading(t.film)}${p.film}`),
    p.gallery && section('gallery', `${heading(t.gallery)}${p.gallery}`, 'gal0'),
    booth && section('booth', `${heading(t.booth)}${booth}`),
    section('end', `${canvas('end')}<div class="still">${heading(t.end)}<p class="soft">${esc(d.bride.short)} ${t.and} ${esc(d.groom.short)}</p></div>`, 'end'),
    section('by', `${p.thanks}<p class="by">${p.w.madeBy}</p>`, 'by0')
  ];
  const gate = `<div class="gate"><canvas aria-hidden="true"></canvas><p class="top soft">${t.top}</p><div class="nm">${names}</div><div class="to"><p class="soft">${p.w.forGuest}</p>${p.who}<button class="btn" type="button" data-open>${t.open}</button></div></div>`;
  return invitationPage({ design: 'truntum', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'truntum.js'], opening: 2900 });
};
