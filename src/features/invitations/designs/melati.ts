import { esc, invitationPage, lines, nameLines, nameSize, ready, type Design } from '../page';
import { canvas, partsOf, section } from '../parts';

/** "Melati": pale green, and strings of jasmine as at a traditional wedding. The guest sweeps the curtain aside. */
export const renderMelati: Design = (invitation, guest, wishes, preview = null) => {
  const d = ready(invitation.data);
  const p = partsOf('melati', d, guest, wishes, preview);
  const names = (fits: number, vw: number, px: number) => {
    const [bride, one] = nameLines(d.bride.short, fits);
    const [groom, two] = nameLines(d.groom.short, fits);
    return `<h1 style="${nameSize(Math.max(one, two + 2), fits, vw, px)}">${bride}<br>&amp; ${groom}</h1>`;
  };
  const when = `${p.date.day} ${p.date.month} ${p.date.year}`;
  const big = (name: string) => {
    const [html, length] = nameLines(name, 7);
    return `<h2 class="name" style="${nameSize(length, 7, 21, 82)}">${html}</h2>`;
  };

  const sections = [
    section('opening', `${canvas('ring')}<div class="in0">${names(8, 15.4, 60)}<p class="soft">${p.date.weekday}, ${when}</p></div><p class="say">${p.welcome}</p>${p.verse}`, 'first'),
    p.ownPhoto(d.photo, 0) && section('photo', `${p.ownPhoto(d.photo, 0)}${canvas('swag')}`, 'main0'),
    section(
      'couple',
      `<div class="him">${p.portrait(d.bride, 1)}${big(d.bride.short)}<b>${esc(d.bride.full)}</b><p class="soft">${lines(d.bride.parents)}</p></div><div class="him r">${p.portrait(d.groom, 2)}${big(d.groom.short)}<b>${esc(d.groom.full)}</b><p class="soft">${lines(d.groom.parents)}</p></div>`,
      'pair'
    ),
    section('events', `<div class="big"><b>${p.date.day}</b><span>${p.date.weekday}<br>${p.date.month} ${p.date.year}</span></div>${p.events}`, 'day'),
    p.ahead && section('count', `<div class="left">${[['d', 'hari'], ['h', 'jam'], ['m', 'menit lagi']].map(([k, label]) => `<div><b data-cd="${k}">0</b><span>${label}</span></div>`).join('')}</div>`, 'day count0'),
    d.stories.length > 0 &&
      section('stories', `${canvas('way')}<h2>Dirangkai pelan-pelan</h2><ul>${d.stories.map((s, i) => `<li>${p.ownPhoto(s.photo, i)}<b>${esc(s.year || s.title)}</b>${s.year && s.title ? `<h3>${esc(s.title)}</h3>` : ''}<p class="soft">${lines(s.text)}</p></li>`).join('')}</ul>`, 'way'),
    p.questions && section('questions', `<h2>Mengenal kami</h2><p class="soft">Ketuk untuk melihat jawabannya.</p>${p.questions}`),
    section('rsvp', `${canvas('hem')}<h2>Kami menunggu kabar Anda</h2>${p.rsvp}`, 'green'),
    p.dress && section('dress', `<h2>Warna hari itu</h2>${p.dress}`),
    p.gifts && section('gifts', `<h2>Tanda kasih</h2>${p.gifts}`),
    p.notes && section('notes', `<h2>Perlu diketahui</h2>${p.notes}`),
    p.film && section('links', `<h2>Film kami</h2>${p.film}`),
    p.gallery && section('gallery', `<h2>Galeri</h2>${p.gallery}`, 'gal0'),
    section('end', `<img src="/invitations/melati/f1.webp" alt=""><h2>Terima kasih</h2>${p.thanks}<p>${esc(d.bride.short)} &amp; ${esc(d.groom.short)}</p><p class="by">Undangan oleh Vanaila</p>`, 'end')
  ];
  const gate = `<div class="gate"><div class="mid">${names(7.5, 20.5, 80)}<p class="soft">${when}${d.city ? `, ${esc(d.city)}` : ''}</p></div><canvas aria-hidden="true"></canvas><div class="to"><p class="soft">Untuk</p>${p.who}<button class="btn" type="button" data-open>Buka undangan</button></div></div>`;
  return invitationPage({ design: 'melati', data: d, plan: invitation.plan, guest, preview, gate, sections, scripts: ['draw.js', 'melati.js'], opening: 2100 });
};
