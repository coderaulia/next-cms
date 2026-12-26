import { esc, invitationPage, lines, nameLines, nameSize, ready, type Design } from '../page';
import { canvas, partsOf, section } from '../parts';

/** "Truntum": indigo cloth with the batik star that parents wear at the wedding of their child. One star opens and fills it. */
export const renderTruntum: Design = (invitation, guest, wishes, preview = null) => {
  const d = ready(invitation.data);
  const p = partsOf('truntum', d, guest, wishes, preview);
  const [bride, one] = nameLines(d.bride.short, 6.5);
  const [groom, two] = nameLines(d.groom.short, 6.5);
  const names = `<h1 style="${nameSize(Math.max(one, two), 6.5, 20, 78)}">${bride}<i>dan</i>${groom}</h1>`;
  const person = (who: typeof d.bride, n: number) => {
    const [html, length] = nameLines(who.short, 10);
    return `<div>${p.portrait(who, n, 'arch')}<h2 style="${nameSize(length, 10, 17, 66)}">${html}</h2><b>${esc(who.full)}</b><p class="soft">${lines(who.parents)}</p></div>`;
  };
  const star = (open: number) => `<canvas data-star="${open.toFixed(2)}" aria-hidden="true"></canvas>`;

  const sections = [
    section('opening', `${canvas('cloth', 'still')}<div class="still">${names}</div>`, 'first'),
    section('welcome', `<p class="say">${p.welcome}</p>${p.verse}<div class="mean">${star(1)}<p>Truntum, motif batik yang dikenakan orang tua di hari pernikahan anaknya. Maknanya menuntun.</p></div>`, 'top0'),
    p.ownPhoto(d.photo, 0) && section('photo', p.ownPhoto(d.photo, 0), 'main0'),
    section('couple', `${person(d.bride, 0)}${person(d.groom, 1)}`, 'two'),
    p.ahead && section('count', `<h2>Tinggal <b data-cd="d">0</b><br>bintang lagi</h2>${canvas('year')}<p class="soft">Setiap hari, satu bintang mekar. Kainnya selesai di hari pernikahan kami.</p>`, 'year'),
    section('events', `<h2>${p.date.weekday},<br>${p.date.day} ${p.date.month} ${p.date.year}</h2>${p.events}`, 'light'),
    d.stories.length > 0 &&
      section('stories', `<h2>Tumbuh lagi,<br>tumbuh terus</h2><ul>${d.stories.map((s, i) => `<li>${star(0.18 + 0.82 * ((i + 1) / d.stories.length) ** 1.5)}<b>${esc(s.year || s.title)}</b>${s.year && s.title ? `<h3>${esc(s.title)}</h3>` : ''}<p class="soft">${lines(s.text)}</p>${p.ownPhoto(s.photo, i + 1)}</li>`).join('')}</ul>`, 'sky'),
    p.questions && section('questions', `<h2>Mengenal kami</h2><p class="soft">Ketuk untuk melihat jawabannya.</p>${p.questions}`),
    section('rsvp', `<h2>Kami menunggu kabar Anda</h2>${p.rsvp}`, 'ans'),
    p.dress && section('dress', `<h2>Busana</h2>${p.dress}`),
    p.gifts && section('gifts', `<h2>Tanda kasih</h2>${p.gifts}`),
    p.notes && section('notes', `<h2>Perlu diketahui</h2>${p.notes}`),
    p.film && section('links', `<h2>Film kami</h2>${p.film}`),
    p.gallery && section('gallery', `<h2>Galeri</h2>${p.gallery}`, 'gal0'),
    section('end', `${canvas('end')}<div class="still"><h2>Terima kasih</h2><p class="soft">${esc(d.bride.short)} dan ${esc(d.groom.short)}</p></div>`, 'end'),
    section('by', `${p.thanks}<p class="by">Undangan oleh Vanaila</p>`, 'by0')
  ];
  const gate = `<div class="gate"><canvas aria-hidden="true"></canvas><p class="top soft">Undangan pernikahan</p><div class="nm">${names}</div><div class="to"><p class="soft">Untuk</p>${p.who}<button class="btn" type="button" data-open>Buka undangan</button></div></div>`;
  return invitationPage({ design: 'truntum', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'truntum.js'], opening: 2900 });
};
