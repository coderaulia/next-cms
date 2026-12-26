import { calendarLink, esc, invitationPage, lines, longDate, mapLink, nameSize, out, ready, reply, type Design } from '../page';
import type { InvitationEvent } from '../types';

/** "Renda": burgundy velvet, linen, lace and a wax seal. */

const pic = (name: string) => `/invitations/renda/${name}`;
/** A photo frame. Without a photo it shows a piece of cloth from the design. */
const frame = (url: string, cloth: string, inside = '', attrs = '') =>
  `<div class="ph0${url ? ' has' : ''}" style="background-image:url('${esc(url || pic(cloth))}')"${attrs}>${url ? '' : inside}</div>`;

export const renderRenda: Design = (invitation, guest, wishes, preview = null) => {
  const d = ready(invitation.data);
  const couple = `${d.bride.short} & ${d.groom.short}`;
  const names = esc(couple);
  const size = (vw: number, px: number) => nameSize(couple.length, 16, vw, px);
  const letters = esc(`${[...d.bride.short][0]}${[...d.groom.short][0]}`.toUpperCase());
  const who = `<b>${esc(guest.name)}</b>`;
  const first = d.events[0];
  const orderedPhotos = [d.photo, ...d.gallery].filter(Boolean);

  const linen = (part: string, inside: string, cls = '') => `<section class="linen ${cls}" data-part="${part}">${inside}</section>`;
  const velvet = (part: string, inside: string) =>
    `<section class="velvet" data-part="${part}"><div class="edge t"></div>${inside}<div class="edge b"></div></section>`;
  const title = (small: string, big: string) => `<p class="ey">${small}</p><h2>${big}</h2>`;
  const card = (inside: string) => `<div class="card"><div>${inside}</div></div>`;

  const oval = (p: typeof d.bride) =>
    `<div><div class="oval">${frame(p.photo, 'linen.jpg', `<span>${esc([...p.short][0])}</span>`)}<img src="${pic('oval.webp')}" alt=""></div><h2>${esc(p.short)}</h2><p><b>${esc(p.full)}</b>${lines(p.parents)}</p></div>`;

  const event = (e: InvitationEvent) =>
    card(
      `<h2>${esc(e.title)}</h2><p class="date">${longDate(e.date)}</p><p>${e.from.replace(':', '.')} sampai ${e.to.replace(':', '.')} ${e.zone}</p><h3>${esc(e.place)}</h3><p>${esc(e.address)}</p><div class="row">${out(mapLink(e), 'Peta')}${out(calendarLink(e, couple), 'Simpan tanggal')}</div>`
    );

  const cloths = ['silk.jpg', 'drape.jpg', 'wine.jpg'];
  const sections = [
    linen(
      'opening',
      `${card(`${frame(d.photo, 'drape.jpg', `<span>${letters}</span>`).replace('class="ph0', 'class="arch ph0')}<p class="ey">Pernikahan</p><h1 style="${size(10, 46)}">${names}</h1><p class="date">${longDate(first.date)}${d.city ? `<br>${esc(d.city)}` : ''}</p>`)}<img class="orn" src="${pic('flower.webp')}" alt=""><p class="ey">Bersama keluarga</p><p class="hello">${lines(d.welcome).replace(/\{tamu\}/g, () => who)}</p>${d.verse ? `<p class="verse">${lines(d.verse)}</p>${d.verseSource ? `<p class="ey src">${esc(d.verseSource)}</p>` : ''}` : ''}`,
      'first'
    ),
    velvet('couple', `<p class="ey">Mempelai</p><div class="pair">${oval(d.bride)}${oval(d.groom)}</div>`),
    d.stories.length &&
      linen(
        'stories',
        `${title('Dari awal', 'Kisah Kami')}<div class="snap" tabindex="0" role="group" aria-label="Kisah kami, geser ke samping">${d.stories
          .map((s, i) => `<div class="pol"><div class="ph">${frame(s.photo, cloths[i % 3])}</div>${s.year ? `<p class="ey">${esc(s.year)}</p>` : ''}<h3>${esc(s.title)}</h3><p>${lines(s.text)}</p></div>`)
          .join('')}</div>`
      ),
    d.questions.length &&
      linen(
        'questions',
        `${title('Mengenal kami', 'Hal-Hal Kecil')}<p>Ketuk kartu untuk membukanya.</p><div class="tap">${d.questions
          .map((q) => `<button type="button" data-flip aria-expanded="false"><span>${esc(q.question)}</span><i>${esc(q.answer)}</i></button>`)
          .join('')}</div>`
      ),
    velvet('events', `${title('Simpan tanggalnya', 'Hari Bahagia')}${d.events.map(event).join('')}`),
    linen(
      'count',
      card(
        `<p class="ey">Menuju hari bahagia</p><div class="count">${[['d', 'hari'], ['h', 'jam'], ['m', 'menit'], ['s', 'detik']].map(([k, label]) => `<div><b data-cd="${k}">00</b><small>${label}</small></div>`).join('')}</div>`
      )
    ),
    orderedPhotos.length > 1 &&
      linen(
        'gallery',
        `${title('Momen kami', 'Galeri')}<div class="pics">${orderedPhotos.map((url, i) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Foto ${i + 1}"><img src="${esc(url)}" alt="" loading="lazy"></a>`).join('')}</div>`,
        'near'
      ),
    velvet(
      'rsvp',
        `${title('Kehadiran', 'RSVP')}<div class="rsvp0">${reply(guest, d)}</div><ul class="wish" data-wishes>${wishes.map((w) => `<li><b>${esc(w.name)}</b><p>${lines(w.text)}</p></li>`).join('')}</ul>`
    ),
    (d.dressText || d.dressColors.length > 0) &&
      linen(
        'dress',
        `${title('Busana', 'Warna Pakaian')}${d.dressText ? `<p>${lines(d.dressText)}</p>` : ''}${d.dressColors.length ? `<div class="dress">${d.dressColors.map((c) => `<span><i style="--c:${c.color}"></i>${esc(c.name)}</span>`).join('')}</div>` : ''}${d.dressNote ? `<p class="note">${lines(d.dressNote)}</p>` : ''}`
      ),
    d.gifts.length &&
      linen(
        'gifts',
        `${title('Tanda kasih', 'Hadiah')}<p>${lines(d.giftText)}</p><div class="gifts">${d.gifts.map((g) => `<div class="gift"><small>${esc(g.bank)}</small><b>${esc(g.number)}</b><small>a.n. ${esc(g.name)}</small><button type="button" data-copy="${esc(g.number.replace(/[\s.-]/g, ''))}">Salin</button></div>`).join('')}</div>`
      ),
    d.film &&
      linen(
        'links',
        `${title('Kisah kami dalam film', 'Film Pranikah')}<a class="film" href="${esc(d.film)}" target="_blank" rel="noopener noreferrer" aria-label="Putar film"><img src="${pic('doily.webp')}" alt="">${frame(orderedPhotos[1] ?? d.photo, 'drape.jpg')}<svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="29" fill="#0003" stroke="#fff" stroke-width="1.5"/><path d="M26 21l16 10-16 10z" fill="#fff"/></svg></a>`
      ),
    (d.notes.length > 0 || d.live) &&
      linen(
        'notes',
        `${title('Sebelum datang', 'Perlu Diketahui')}<div class="know">${d.notes.map((n) => `<div><p class="ey">${esc(n.title)}</p><p>${lines(n.text)}</p></div>`).join('')}${d.live ? `<div><p class="ey">Siaran langsung</p><p>Bagi Anda yang berhalangan hadir</p>${out(d.live, 'Buka siaran')}</div>` : ''}</div>`
      ),
    linen(
      'links',
      `<div class="ring"><img src="${pic('doily.webp')}" alt=""><div><p class="ey">Dengan cinta</p><h2>Terima Kasih</h2><p>${names}</p></div></div>${d.thanks ? `<p class="bye">${lines(d.thanks)}</p>` : ''}<p class="note by">Undangan oleh Vanaila</p>`,
      'end'
    )
  ];

  return invitationPage({ design: 'renda', data: d, plan: invitation.plan, guest, preview, sections, gate: `<div class="gate"><div><p class="ey">Pernikahan</p><h1 style="${size(12.4, 56)}">${names}</h1></div><div class="env" aria-hidden="true"><div class="bk"></div><div class="cd" style="${size(8.4, 38)}">${names}</div><div class="pk"></div><div class="fl"><i></i></div><div class="bd"></div><div class="sl"><img src="${pic('seal.webp')}" alt=""><span>${letters}</span></div></div><div class="to"><p>Kepada yang terhormat<b>${esc(guest.name)}</b></p><button class="btn" type="button" data-open>Buka undangan</button></div></div>` });
};
