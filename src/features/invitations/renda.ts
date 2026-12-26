import { env } from '@/services/env';
import { serializeJsonForScript } from '@/services/requestSecurity';

import { planOf } from '@/config/invitation-plans';

import { takesReplies, type Wish } from './store';
import { timeZones, type Invitation, type InvitationData, type InvitationEvent, type InvitationGuest } from './types';
import { safeLink } from './validators';

/**
 * The "Renda" invitation as one HTML page: burgundy velvet, linen, lace and a wax seal. It is not a React page, so
 * none of the public site's styles or scripts load with it. Everything a couple or guest typed goes through `esc`.
 */

const version = process.env.NEXT_PUBLIC_INVITATIONS_VERSION ?? '';
export const invitationAsset = (file: string) => `/invitations/${file}${version ? `?v=${version}` : ''}`;

export const esc = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
const lines = (value: string) => esc(value).replace(/\n/g, '<br>');

const pic = (name: string) => `/invitations/renda/${name}`;
/** A photo frame. Without a photo it shows a piece of cloth from the design. */
const frame = (url: string, cloth: string, inside = '', attrs = '') =>
  `<div class="ph0${url ? ' has' : ''}" style="background-image:url('${esc(url || pic(cloth))}')"${attrs}>${url ? '' : inside}</div>`;

export function longDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(`${date}T00:00:00Z`));
}

const offsets = { WIB: '+07:00', WITA: '+08:00', WIT: '+09:00' };
export const startsAt = (event: InvitationEvent) => `${event.date}T${event.from}:00${offsets[event.zone]}`;

export function calendarLink(event: InvitationEvent, couple: string) {
  const day = event.date.replace(/-/g, '');
  const next = new Date(`${event.date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  // An event that ends after midnight ends on the next day.
  const last = event.to > event.from ? day : next.toISOString().slice(0, 10).replace(/-/g, '');
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.title} ${couple}`,
    dates: `${day}T${event.from.replace(':', '')}00/${last}T${event.to.replace(':', '')}00`,
    ctz: timeZones[event.zone],
    location: [event.place, event.address].filter(Boolean).join(', ')
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

const mapLink = (event: InvitationEvent) =>
  safeLink(event.map, 'map') ||
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${event.place} ${event.address}`.trim() })}`;

const out = (href: string, label: string) =>
  `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

const head = (title: string, extra = '') => `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title>${extra}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500&display=swap">
<link rel="stylesheet" href="${invitationAsset('renda.css')}"></head>`;

/** What people see instead of an invitation: a changed link, or one that is not open yet or no longer. */
export function renderClosed(title: string, text: string) {
  return `${head(title)}<body class="bad"><div class="lost"><img src="${pic('seal.webp')}" alt=""><h1>${esc(title)}</h1><p>${esc(text)}</p></div></body></html>`;
}

/**
 * A draft is shown while it is still being filled in: missing names get stand-ins, rows without their main text stay
 * out. A published invitation has everything (`invitationProblems`), so for guests this changes nothing.
 */
function ready(data: InvitationData): InvitationData {
  const name = (person: InvitationData['bride'], standIn: string) => ({
    ...person,
    short: person.short.trim() || person.full.trim().split(/\s+/)[0] || standIn,
    full: person.full.trim() || person.short.trim() || standIn
  });
  const soon = new Date(Date.now() + 180 * 86_400_000).toISOString().slice(0, 10);
  const events = data.events.length ? data.events : [{ title: '', date: '', from: '08:00', to: '10:00', zone: 'WIB' as const, place: '', address: '', map: '' }];
  return {
    ...data,
    bride: name(data.bride, 'Mempelai'),
    groom: name(data.groom, 'Pasangan'),
    events: events.map((event) => ({ ...event, title: event.title.trim() || 'Acara', date: event.date || soon, place: event.place.trim() || 'Tempat acara' })),
    stories: data.stories.filter((story) => story.title.trim() || story.text.trim() || story.photo),
    questions: data.questions.filter((item) => item.question.trim() && item.answer.trim()),
    gifts: data.gifts.filter((gift) => gift.number.trim()),
    notes: data.notes.filter((note) => note.title.trim() || note.text.trim()),
    film: safeLink(data.film, 'film'),
    live: safeLink(data.live, 'live')
  };
}

type Guest = Pick<InvitationGuest, 'key' | 'name' | 'seats' | 'groupName' | 'reply' | 'coming' | 'wish'> & { arrivedAt: string | null };

export function renderRenda(invitation: Pick<Invitation, 'data' | 'plan'>, guest: Guest, wishes: Wish[], preview: 'closed' | 'open' | null = null) {
  const d = ready(invitation.data);
  const couple = `${d.bride.short} & ${d.groom.short}`;
  const names = esc(couple);
  // Script letters stay on one line: long names get smaller instead of breaking.
  const size = (vw: number, px: number) => {
    const k = Math.min(1, 16 / couple.length);
    return `font-size:min(${(vw * k).toFixed(2)}vw,${(px * k).toFixed(1)}px)`;
  };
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
        `${title('Kehadiran', 'RSVP')}<div class="rsvp0">${reply(guest, takesReplies(d), d.replyUntil)}</div><ul class="wish" data-wishes>${wishes.map((w) => `<li><b>${esc(w.name)}</b><p>${lines(w.text)}</p></li>`).join('')}</ul>`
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

  const share = d.photo ? new URL(d.photo, env.siteUrl).href : new URL(pic('share.jpg'), env.siteUrl).href;
  const meta = `<meta property="og:type" content="website"><meta property="og:title" content="Undangan pernikahan ${names}"><meta property="og:description" content="Untuk ${esc(guest.name)}. ${longDate(first.date)}${d.city ? `, ${esc(d.city)}` : ''}."><meta property="og:image" content="${esc(share)}">`;
  const config = {
    key: guest.key, preview: preview !== null, door: planOf(invitation.plan).door, starts: startsAt(first), name: guest.name, group: guest.groupName, seats: guest.seats,
    reply: guest.reply, coming: guest.coming, wish: guest.wish, canReply: takesReplies(d) && !guest.arrivedAt,
    url: new URL(`/inv/${guest.key}`, env.siteUrl).href
  };

  return `${head(`Undangan pernikahan ${couple}`, meta)}<body${preview === 'open' ? ' class="open"' : ''}>
<div class="gate"><div><p class="ey">Pernikahan</p><h1 style="${size(12.4, 56)}">${names}</h1></div><div class="env" aria-hidden="true"><div class="bk"></div><div class="cd" style="${size(8.4, 38)}">${names}</div><div class="pk"></div><div class="fl"><i></i></div><div class="bd"></div><div class="sl"><img src="${pic('seal.webp')}" alt=""><span>${letters}</span></div></div><div class="to"><p>Kepada yang terhormat<b>${esc(guest.name)}</b></p><button class="btn" type="button" data-open>Buka undangan</button></div></div>
<main>${sections.filter(Boolean).join('\n')}</main>
<script type="application/json" id="inv">${serializeJsonForScript(config)}</script><script src="${invitationAsset('qrcode.js')}"></script><script src="${invitationAsset('inv.js')}"></script></body></html>`;
}

function reply(guest: Guest, open: boolean, until: string) {
  if (!open && !guest.reply) return `<p>Batas waktu konfirmasi telah lewat. Silakan hubungi kedua mempelai secara langsung.</p>`;
  const no = guest.reply === 'no';
  return `<form class="rsvp"${guest.reply ? ' hidden' : ''}><p class="ask">Mohon kabari kami${until ? ` sebelum ${longDate(until)} berakhir` : ' apabila Anda dapat hadir'}.</p><fieldset><legend>Apakah Anda dapat hadir?</legend><label class="pick"><input type="radio" name="yes" id="yes"${no ? '' : ' checked'}><span>Dengan senang hati</span></label><label class="pick"><input type="radio" name="yes" id="no"${no ? ' checked' : ''}><span>Belum bisa hadir</span></label></fieldset>
<div data-count${no ? ' hidden' : ''}><span class="lab">Jumlah yang hadir</span><div class="step"><button type="button" aria-label="Kurangi" data-less>−</button><b aria-live="polite" data-n>${guest.coming || guest.seats}</b><button type="button" aria-label="Tambah" data-more>+</button></div><p class="note">Undangan ini berlaku untuk ${guest.seats} orang.</p></div>
<label><span class="lab">Ucapan dan doa</span><textarea id="wish" maxlength="500" placeholder="Tulis ucapan Anda untuk kedua mempelai">${esc(guest.wish)}</textarea></label><p class="oops" role="alert" hidden></p><p class="note">Nama dan ucapan Anda tampil di undangan ini. <a href="/id/privacy-policy" target="_blank" rel="noopener">Privasi</a></p><button class="go">Kirim</button></form><div class="pass" hidden></div>`;
}
