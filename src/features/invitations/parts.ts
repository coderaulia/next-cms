import type { InvitationDesign } from '@/config/invitation-designs';

import type { Wish } from './store';
import { calendarLink, esc, lines, longDate, mapLink, out, reply, startsAt, type Guest, type PreviewMode } from './page';
import type { InvitationData, InvitationPerson } from './types';

/**
 * Pieces that Melati, Truntum and Temu build their sections from. The designs decide the order, the headings and the
 * looks. A part the couple left empty returns ''.
 */
export function partsOf(design: InvitationDesign, d: InvitationData, guest: Guest, wishes: Wish[], preview: PreviewMode) {
  const couple = `${d.bride.short} & ${d.groom.short}`;
  const cloth = (n: number) => `/invitations/${design}/photo-${(n % 3) + 1}.webp`;

  /** A photo, or in its place a picture from the design. In the example and the editor that one says a photo goes here. */
  const photo = (url: string, n: number, cls = '', inside = '') =>
    url
      ? `<div class="pic has ${cls}" style="background-image:url('${esc(url)}')"></div>`
      : `<div class="pic ${cls}" style="background-image:url('${cloth(n)}')"${preview ? ' data-hint="Foto Anda"' : ''}>${inside}</div>`;

  /** Guests never see an empty frame: without a photo it only shows while the couple is still choosing. */
  const ownPhoto = (url: string, n: number, cls = '') => (url || preview ? photo(url, n, cls) : '');
  const portrait = (person: InvitationPerson, n: number, cls = '') => photo(person.photo, n, cls, `<span>${esc([...person.short][0])}</span>`);

  const gallery = d.gallery.length
    ? `<div class="gal">${d.gallery.map((url, i) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Foto ${i + 1}"><img src="${esc(url)}" alt="" loading="lazy"></a>`).join('')}</div>`
    : preview
      ? `<div class="gal">${[0, 1, 2, 1, 2, 0].map((n) => photo('', n)).join('')}</div>`
      : '';

  const first = d.events[0];
  const oneDay = d.events.every((event) => event.date === first.date);
  const hours = (event: typeof first) => `${event.from.replace(':', '.')} sampai ${event.to.replace(':', '.')} ${event.zone}`;
  const events = d.events
    .map(
      (event) =>
        `<div class="ev"><time>${event.from.replace(':', '.')}</time><h3>${esc(event.title)}</h3><div class="wh">${oneDay ? '' : `<p class="on">${longDate(event.date)}</p>`}<p class="hr">${hours(event)}</p><p>${esc(event.place)}</p>${event.address ? `<p class="soft">${esc(event.address)}</p>` : ''}</div><div class="row">${out(mapLink(event), 'Lihat peta')}${out(calendarLink(event, couple), 'Simpan tanggal')}</div></div>`
    )
    .join('');

  const [weekday, rest] = longDate(first.date).split(', ');
  const [day, month, year] = rest.split(' ');

  return {
    who: `<b>${esc(guest.name)}</b>`,
    welcome: lines(d.welcome).replace(/\{tamu\}/g, () => `<b>${esc(guest.name)}</b>`),
    verse: d.verse ? `<blockquote class="verse">${lines(d.verse)}${d.verseSource ? `<small>${esc(d.verseSource)}</small>` : ''}</blockquote>` : '',
    date: { weekday, day, month, year, full: longDate(first.date) },
    /** The day is still to come; afterwards a countdown says nothing. */
    ahead: Date.parse(startsAt(first)) > Date.now(),
    photo, ownPhoto, portrait, gallery, events,
    questions: d.questions.length
      ? `<div class="quiz">${d.questions.map((q) => `<button type="button" data-flip aria-expanded="false"><span>${esc(q.question)}</span><i>${esc(q.answer)}</i></button>`).join('')}</div>`
      : '',
    rsvp: `<div class="rsvp0">${reply(guest, d)}</div><ul class="wish" data-wishes>${wishes.map((w) => `<li><b>${esc(w.name)}</b><p>${lines(w.text)}</p></li>`).join('')}</ul>`,
    dress:
      d.dressText || d.dressColors.length
        ? `${d.dressText ? `<p class="soft">${lines(d.dressText)}</p>` : ''}${d.dressColors.length ? `<div class="wear">${d.dressColors.map((c) => `<div><i style="--c:${c.color}"></i><span>${esc(c.name)}</span></div>`).join('')}</div>` : ''}${d.dressNote ? `<p class="soft">${lines(d.dressNote)}</p>` : ''}`
        : '',
    gifts: d.gifts.length
      ? `<p class="soft">${lines(d.giftText)}</p><div class="gifts">${d.gifts.map((g) => `<div class="gift"><small>${esc(g.bank)}</small><b>${esc(g.number)}</b><small>a.n. ${esc(g.name)}</small><button type="button" data-copy="${esc(g.number.replace(/[\s.-]/g, ''))}">Salin</button></div>`).join('')}</div>`
      : '',
    film: d.film
      ? `<a class="film" href="${esc(d.film)}" target="_blank" rel="noopener noreferrer" aria-label="Putar film">${photo(d.photo || d.gallery[0] || '', 1)}<svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="30" fill="#fff"/><path d="M26 21l16 10-16 10z" fill="#222"/></svg></a>`
      : '',
    notes:
      d.notes.length || d.live
        ? `<div class="know">${d.notes.map((n) => `<div><h3>${esc(n.title)}</h3><p class="soft">${lines(n.text)}</p></div>`).join('')}${d.live ? `<div><h3>Siaran langsung</h3><p class="soft">Bagi Anda yang berhalangan hadir</p>${out(d.live, 'Buka siaran')}</div>` : ''}</div>`
        : '',
    thanks: d.thanks ? `<p class="bye">${lines(d.thanks)}</p>` : ''
  };
}

export const section = (part: string, inside: string, cls = '') => `<section class="${cls}" data-part="${part}">${inside}</section>`;
export const canvas = (name: string, cls = '') => `<canvas class="${cls}" data-draw="${name}" aria-hidden="true"></canvas>`;
