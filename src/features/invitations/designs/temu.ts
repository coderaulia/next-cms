import { esc, invitationPage, lines, nameLines, nameSize, ready, type Design } from '../page';
import { partsOf, section } from '../parts';

/** "Temu": two circles, one for each of the couple. The guest brings them together and the date appears where they meet. */
export const renderTemu: Design = (invitation, guest, wishes, preview = null) => {
  const d = ready(invitation.data);
  const p = partsOf('temu', d, guest, wishes, preview);
  const [bride, groom] = [d.bride.short, d.groom.short];
  const named = (tag: string, name: string, fits: number, vw: number, px: number, cls = '') => {
    const [html, length] = nameLines(name, fits);
    return `<${tag} class="${cls}" style="${nameSize(length, fits, vw, px)}">${html}</${tag}>`;
  };
  const short = d.events[0].date.split('-').reverse().map((part) => part.slice(-2)).join('.');
  const person = (who: typeof d.bride, n: number, side: string) =>
    `<div class="who ${side}">${p.portrait(who, n)}${named('h2', who.short, 8, 20, 78)}<b>${esc(who.full)}</b><p class="soft">${lines(who.parents)}</p></div>`;
  // From just under one and a half times apart to well over each other: the last moment is the closest.
  const gap = (i: number) => (d.stories.length < 2 ? 0.62 : 1.36 - (0.74 * i) / (d.stories.length - 1)).toFixed(2);

  const sections = [
    section('opening', `<div class="c still"></div><div class="c b still"></div>${named('h1', bride, 8.5, 19, 74, 'n1 still')}<p class="dt still">${p.date.day} ${p.date.month} ${p.date.year}${d.city ? `<br>${esc(d.city)}` : ''}</p>${named('h1', groom, 8.5, 19, 74, 'n2 still')}`, 'first'),
    section('welcome', `<p class="say">${p.welcome}</p>${p.verse}`, 'top0'),
    p.ownPhoto(d.photo, 2) && section('photo', p.ownPhoto(d.photo, 2), 'main0'),
    section('couple', `${person(d.bride, 0, 'l')}${person(d.groom, 1, 'r')}`, 'pair'),
    d.stories.length > 0 &&
      section('stories', `<h2>Dulu jauh.</h2><ul>${d.stories.map((s, i) => `<li><canvas data-gap="${gap(i)}" aria-hidden="true"></canvas><b>${esc(s.year || s.title)}</b>${s.year && s.title ? `<h3>${esc(s.title)}</h3>` : ''}<p class="soft">${lines(s.text)}</p>${p.ownPhoto(s.photo, i)}</li>`).join('')}</ul>`, 'sto'),
    p.ahead && section('count', `<h2><b data-cd="d">0</b> hari lagi</h2><canvas data-gap="now" aria-hidden="true"></canvas>`, 'gap'),
    section('events', `<h2>${p.date.weekday},<br>${p.date.day} ${p.date.month}</h2>${p.events}`, 'day'),
    p.questions && section('questions', `<h2>Kenalan dulu</h2>${p.questions}`),
    section('rsvp', `<h2>Bisa datang?</h2>${p.rsvp}`, 'ans'),
    p.dress && section('dress', `<h2>Pakai warna ini</h2>${p.dress}`),
    p.gifts && section('gifts', `<h2>Kado</h2>${p.gifts}`),
    p.notes && section('notes', `<h2>Sebelum datang</h2>${p.notes}`),
    p.film && section('links', `<h2>Film kami</h2>${p.film}`),
    p.gallery && section('gallery', `<h2>Foto-foto kami</h2>${p.gallery}`, 'gal0'),
    section('end', `<div class="c"></div><div class="c b"></div><div class="tx"><h2>Terima kasih</h2><p>${esc(bride)} &amp; ${esc(groom)}</p></div>`, 'end'),
    section('by', `${p.thanks}<p class="by">Undangan oleh Vanaila</p>`, 'by0')
  ];
  const circle = (name: string, cls: string) => `<div class="c ${cls}">${named('span', name, 7.5, 12.8, 50)}</div>`;
  const gate = `<div class="gate">${circle(bride, '')}${circle(groom, 'b')}<div class="lens">${short}</div><div class="to"><div><p class="soft">Pertemukan keduanya,</p>${p.who}</div><button class="btn" type="button" data-open>Buka</button></div></div>`;
  return invitationPage({ design: 'temu', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'temu.js'], opening: 2500 });
};
