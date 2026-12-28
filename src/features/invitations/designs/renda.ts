import type { RendaLook } from '@/config/invitation-designs';
import { wordsFor } from '@/content/invitationPage';
import { copyFor, defineCopy } from '@/i18n/pageCopy';

import { boothPart } from '../booth';
import { calendarLink, esc, hours, invitationPage, lines, longDate, mapLink, nameSize, noAlbum, out, ready, reply, type Design } from '../page';
import type { InvitationEvent } from '../types';

/**
 * "Renda": burgundy velvet, linen, lace and a wax seal. The others are the same invitation:
 * "Mawar" in dusty rose, olive and moss green, "Mutiara" in ivory silk with pearls, "Zamrud" in emerald with gold.
 */

const lace = { oval: 'renda/oval.webp', doily: 'renda/doily.webp', flower: 'renda/flower.webp' };
const pictures = {
  renda: { linen: 'renda/linen.jpg', drape: 'renda/drape.jpg', cloth: 'renda/wine.jpg', seal: 'renda/seal.webp', ...lace },
  mawar: { linen: 'mawar/linen.jpg', drape: 'mawar/drape.jpg', cloth: 'mawar/olive.jpg', seal: 'mawar/seal.webp', ...lace },
  mutiara: { linen: 'mutiara/paper.jpg', drape: 'mutiara/silk.jpg', cloth: 'mutiara/satin.jpg', seal: 'mutiara/seal.webp', oval: 'mutiara/oval.webp', doily: 'mutiara/doily.webp', flower: 'mutiara/flower.webp' },
  zamrud: { linen: 'zamrud/paper.jpg', drape: 'zamrud/drape.jpg', cloth: 'zamrud/velvet.jpg', seal: 'zamrud/seal.webp', oval: 'zamrud/oval.webp', doily: 'zamrud/doily.webp', flower: 'zamrud/flower.webp' }
} satisfies Record<RendaLook, Record<string, string>>;
const pic = (file: string) => `/invitations/${file}`;
const copy = defineCopy({
  en: {
    wedding: 'The wedding of', families: 'With our families', dear: 'Dear', open: 'Open invitation',
    couple: 'The bride and groom', stories: ['From the beginning', 'Our Story'], questions: ['Get to know us', 'Little Things'], tap: 'Tap a card to open it.',
    events: ['Save the date', 'The Happy Day'], count: 'Counting down to the day', gallery: ['Our moments', 'Gallery'], rsvp: 'Attendance',
    dress: ['Attire', 'Dress Colours'], gifts: ['A token of love', 'Gifts'], film: ['Our story on film', 'Prewedding Film'],
    notes: ['Before you come', 'Good to Know'], booth: ['Keepsake', 'Photobooth'], love: 'With love', thanks: 'Thank You'
  },
  id: {
    wedding: 'Pernikahan', families: 'Bersama keluarga', dear: 'Kepada yang terhormat', open: 'Buka undangan',
    couple: 'Mempelai', stories: ['Dari awal', 'Kisah Kami'], questions: ['Mengenal kami', 'Hal-Hal Kecil'], tap: 'Ketuk kartu untuk membukanya.',
    events: ['Simpan tanggalnya', 'Hari Bahagia'], count: 'Menuju hari bahagia', gallery: ['Momen kami', 'Galeri'], rsvp: 'Kehadiran',
    dress: ['Busana', 'Warna Pakaian'], gifts: ['Tanda kasih', 'Hadiah'], film: ['Kisah kami dalam film', 'Film Pranikah'],
    notes: ['Sebelum datang', 'Perlu Diketahui'], booth: ['Kenang-kenangan', 'Photobooth'], love: 'Dengan cinta', thanks: 'Terima Kasih'
  }
});

/** A photo frame. Without a photo it shows a piece of cloth from the design. */
const frame = (url: string, cloth: string, inside = '', attrs = '') =>
  `<div class="ph0${url ? ' has' : ''}" style="background-image:url('${esc(url || pic(cloth))}')"${attrs}>${url ? '' : inside}</div>`;

const drawnAs = (look: RendaLook): Design => (invitation, guest, wishes, preview = null, album) => {
  const d = ready(invitation.data);
  const own = pictures[look];
  const w = wordsFor(d.language);
  const c = copyFor(copy, d.language);
  const couple = `${d.bride.short} & ${d.groom.short}`;
  // Long names go on two lines, so that they stay readable.
  const long = couple.length > 18;
  const names = long
    ? `<span data-fit="2">${esc(d.bride.short)} &amp;</span><span data-fit="2">${esc(d.groom.short)}</span>`
    : `<span data-fit="1">${esc(couple)}</span>`;
  const size = (vw: number, px: number) => nameSize(long ? 20 : couple.length, 16, vw, px);
  const letters = esc(`${[...d.bride.short][0]}${[...d.groom.short][0]}`.toUpperCase());
  const who = `<b>${esc(guest.name)}</b>`;
  const first = d.events[0];

  const linen = (part: string, inside: string, cls = '') => `<section class="linen ${cls}" data-part="${part}">${inside}</section>`;
  const velvet = (part: string, inside: string) =>
    `<section class="velvet" data-part="${part}"><div class="edge t"></div>${inside}<div class="edge b"></div></section>`;
  const title = ([small, big]: readonly string[]) => `<p class="ey">${small}</p><h2 data-fit="2">${big}</h2>`;
  const card = (inside: string) => `<div class="card"><div>${inside}</div></div>`;

  const oval = (p: typeof d.bride) =>
    `<div><div class="oval">${frame(p.photo, own.linen, `<span>${esc([...p.short][0])}</span>`)}<img src="${pic(own.oval)}" alt=""></div><h2 data-fit="${p.short.includes(' ') ? 2 : 1}">${esc(p.short)}</h2><p><b>${esc(p.full)}</b>${lines(p.parents)}</p></div>`;

  const event = (e: InvitationEvent) =>
    card(
      `<h2 data-fit="3">${esc(e.title)}</h2><p class="date">${longDate(e.date, d.language)}</p><p>${hours(e, d.language)}</p><h3 data-fit="2">${esc(e.place)}</h3><p>${esc(e.address)}</p><div class="row">${out(mapLink(e), w.map)}${out(calendarLink(e, couple), w.save)}</div>`
    );

  const cloths = ['renda/silk.jpg', own.drape, own.cloth];
  const booth = boothPart({ ...invitation, data: d }, guest, preview, album ?? noAlbum);
  const sections = [
    linen(
      'opening',
      `${card(`${frame(d.photo, own.drape, `<span>${letters}</span>`).replace('class="ph0', 'class="arch ph0')}<p class="ey">${c.wedding}</p><h1 style="${size(10, 40)}">${names}</h1><p class="date">${longDate(first.date, d.language)}${d.city ? `<br>${esc(d.city)}` : ''}</p>`)}<img class="orn" src="${pic(own.flower)}" alt=""><p class="ey">${c.families}</p><p class="hello">${lines(d.welcome).replace(/\{tamu\}/g, () => who)}</p>${d.verse ? `<p class="verse">${lines(d.verse)}</p>${d.verseSource ? `<p class="ey src">${esc(d.verseSource)}</p>` : ''}` : ''}`,
      'first'
    ),
    velvet('couple', `<p class="ey" data-fit="2">${esc(d.coupleTitle.trim() || c.couple)}</p><div class="pair">${oval(d.bride)}${oval(d.groom)}</div>`),
    d.stories.length &&
      linen(
        'stories',
        `${title(c.stories)}<ol class="line">${d.stories
          .map((s, i) => `<li>${s.year ? `<p class="ey">${esc(s.year)}</p>` : ''}${s.title ? `<h3 data-fit="2">${esc(s.title)}</h3>` : ''}${s.text ? `<p>${lines(s.text)}</p>` : ''}${s.photo ? frame(s.photo, cloths[i % 3]) : ''}</li>`)
          .join('')}</ol>`
      ),
    d.questions.length &&
      linen(
        'questions',
        `${title(c.questions)}<p>${c.tap}</p><div class="tap">${d.questions
          .map((q) => `<button type="button" data-flip aria-expanded="false"><span class="in"><span>${esc(q.question)}</span><i data-fit="2">${esc(q.answer)}</i></span></button>`)
          .join('')}</div>`
      ),
    velvet('events', `${title(c.events)}${d.events.map(event).join('')}`),
    linen(
      'count',
      card(
        `<p class="ey">${c.count}</p><div class="count">${[['d', w.days], ['h', w.hours], ['m', w.minutes], ['s', w.seconds]].map(([k, label]) => `<div><b data-cd="${k}">00</b><small>${label}</small></div>`).join('')}</div>`
      )
    ),
    d.gallery.length > 0 &&
      linen(
        'gallery',
        `${title(c.gallery)}<div class="pics">${d.gallery.map((url, i) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${w.photo} ${i + 1}"><img src="${esc(url)}" alt="" loading="lazy"></a>`).join('')}</div>`,
        'near'
      ),
    booth && linen('booth', `${title(c.booth)}${booth}`),
    velvet(
      'rsvp',
        `${title([c.rsvp, 'RSVP'])}<div class="rsvp0">${reply(guest, d, preview)}</div><ul class="wish" data-wishes>${wishes.map((w) => `<li><b data-fit="2">${esc(w.name)}</b><p>${lines(w.text)}</p></li>`).join('')}</ul>`
    ),
    (d.dressText || d.dressColors.length > 0) &&
      linen(
        'dress',
        `${title(c.dress)}${d.dressText ? `<p>${lines(d.dressText)}</p>` : ''}${d.dressColors.length ? `<div class="dress">${d.dressColors.map((color) => `<div><i style="--c:${color.color}"></i><span>${esc(color.name)}</span></div>`).join('')}</div>` : ''}${d.dressNote ? `<p class="note">${lines(d.dressNote)}</p>` : ''}`
      ),
    d.gifts.length &&
      linen(
        'gifts',
        `${title(c.gifts)}<p>${lines(d.giftText)}</p><div class="gifts">${d.gifts.map((g) => `<div class="gift"><small>${esc(g.bank)}</small><b data-fit="1">${esc(g.number)}</b><small>${w.accountName} ${esc(g.name)}</small><button type="button" data-copy="${esc(g.number.replace(/[\s.-]/g, ''))}">${w.copy}</button></div>`).join('')}</div>`
      ),
    d.film &&
      linen(
        'links',
        `${title(c.film)}<a class="film" href="${esc(d.film)}" target="_blank" rel="noopener noreferrer" aria-label="${w.playFilm}"><img src="${pic(own.doily)}" alt="">${frame(d.gallery[0] || d.photo, own.drape)}<svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="29" fill="#0003" stroke="#fff" stroke-width="1.5"/><path d="M26 21l16 10-16 10z" fill="#fff"/></svg></a>`
      ),
    (d.notes.length > 0 || d.live) &&
      linen(
        'notes',
        `${title(c.notes)}<div class="know">${d.notes.map((n) => `<div><p class="ey" data-fit="2">${esc(n.title)}</p><p>${lines(n.text)}</p></div>`).join('')}${d.live ? `<div><p class="ey">${w.live}</p><p>${w.liveText}</p>${out(d.live, w.openLive)}</div>` : ''}</div>`
      ),
    linen(
      'links',
      `<div class="ring"><img src="${pic(own.doily)}" alt=""><div><p class="ey">${c.love}</p><h2 data-fit="2">${c.thanks}</h2><p>${names}</p></div></div>${d.thanks ? `<p class="bye">${lines(d.thanks)}</p>` : ''}<p class="note by">${w.madeBy}</p>`,
      'end'
    )
  ];

  return invitationPage({ design: look, data: d, plan: invitation.plan, guest, preview, sections, gate: `<div class="gate"><div><p class="ey">${c.wedding}</p><h1 style="${size(12.4, 52)}">${names}</h1></div><div class="env" aria-hidden="true"><div class="bk"></div><div class="cd"><div style="${size(8.4, 34)}">${names}</div></div><div class="pk"></div><div class="fl"><i></i></div><div class="bd"></div><div class="sl"><img src="${pic(own.seal)}" alt=""><span>${letters}</span></div></div><div class="to"><p>${c.dear}<b data-fit="2">${esc(guest.name)}</b></p><button class="btn" type="button" data-open>${c.open}</button></div></div>` });
};

export const renderRenda = drawnAs('renda');
export const renderMawar = drawnAs('mawar');
export const renderMutiara = drawnAs('mutiara');
export const renderZamrud = drawnAs('zamrud');
