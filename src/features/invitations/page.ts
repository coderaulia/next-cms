import { planOf } from '@/config/invitation-plans';
import type { InvitationDesign } from '@/config/invitation-designs';
import { env } from '@/services/env';
import { serializeJsonForScript } from '@/services/requestSecurity';

import { takesReplies, type Wish } from './store';
import { timeZones, type Invitation, type InvitationData, type InvitationEvent, type InvitationGuest } from './types';
import { safeLink } from './validators';

/**
 * What all invitation designs share. An invitation is one HTML page and not a React page, so none of the public site's
 * styles or scripts load with it. Everything a couple or guest typed goes through `esc`.
 */

const version = process.env.NEXT_PUBLIC_INVITATIONS_VERSION ?? '';
export const invitationAsset = (file: string) => `/invitations/${file}${version ? `?v=${version}` : ''}`;

export const esc = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
export const lines = (value: string) => esc(value).replace(/\n/g, '<br>');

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

export const mapLink = (event: InvitationEvent) =>
  safeLink(event.map, 'map') ||
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${event.place} ${event.address}`.trim() })}`;

export const out = (href: string, label: string) =>
  `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

/** Fonts of each design, as Google Fonts asks for them. */
const fonts: Record<InvitationDesign, string> = {
  renda: 'Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500',
  melati: 'Italiana&family=Albert+Sans:wght@350;450;500',
  truntum: 'Bellefair&family=Instrument+Sans:wght@400;450;500',
  temu: 'Urbanist:wght@300;450;550;650'
};

const head = (design: InvitationDesign, title: string, extra = '') => `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title>${extra}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${fonts[design].replace(/&/g, '&amp;')}&amp;display=swap">
<link rel="stylesheet" href="${invitationAsset('base.css')}"><link rel="stylesheet" href="${invitationAsset(`${design}.css`)}"></head>`;

/** What people see instead of an invitation: a changed link, or one that is not open yet or no longer. */
export function renderClosed(title: string, text: string, design: InvitationDesign = 'renda') {
  const seal = design === 'renda' ? '<img src="/invitations/renda/seal.webp" alt="">' : '';
  return `${head(design, title)}<body class="bad"><div class="lost">${seal}<h1>${esc(title)}</h1><p>${esc(text)}</p></div></body></html>`;
}

/**
 * A draft is shown while it is still being filled in: missing names get stand-ins, rows without their main text stay
 * out. A published invitation has everything (`invitationProblems`), so for guests this changes nothing.
 */
export function ready(data: InvitationData): InvitationData {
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

export type Guest = Pick<InvitationGuest, 'key' | 'name' | 'seats' | 'groupName' | 'reply' | 'coming' | 'wish'> & { arrivedAt: string | null };

export type Page = Pick<Invitation, 'data' | 'plan'>;
/** null: a guest's own page. Otherwise the example or the editor: from the cover, or straight inside. */
export type PreviewMode = 'closed' | 'open' | null;
export type Design = (invitation: Page, guest: Guest, wishes: Wish[], preview?: PreviewMode) => string;

/** Large names stay on one line: long ones get smaller. `fits` is how many letters fit at the full size. */
export const nameSize = (length: number, fits: number, vw: number, px: number) => {
  const k = Math.min(1, fits / length);
  return `font-size:min(${(vw * k).toFixed(2)}vw,${(px * k).toFixed(1)}px)`;
};

/** A long name of several words goes on two lines, so that it can stay large: [the lines as HTML, letters in the longest]. */
export function nameLines(name: string, fits: number): [string, number] {
  const count = (text: string) => [...text].length;
  const words = name.split(/\s+/);
  if (count(name) <= fits * 1.4 || words.length < 2) return [esc(name), count(name)];
  const pairs = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  const longest = (pair: string[]) => Math.max(...pair.map(count));
  const best = pairs.reduce((a, b) => (longest(b) < longest(a) ? b : a));
  return [best.map(esc).join('<br>'), longest(best)];
}

/** The whole page around a design's cover and sections. `scripts` run before the shared inv.js. */
export function invitationPage(options: {
  design: InvitationDesign; data: InvitationData; plan: Page['plan']; guest: Guest; preview: PreviewMode; gate: string; sections: (string | 0 | false)[]; scripts?: string[]; opening?: number;
}) {
  const { design, data: d, guest, preview, gate, sections, scripts = [], opening = 2700 } = options;
  const couple = `${d.bride.short} & ${d.groom.short}`;
  const first = d.events[0];
  const share = new URL(d.photo || `/invitations/${design}/share.jpg`, env.siteUrl).href;
  const meta = `<meta property="og:type" content="website"><meta property="og:title" content="Undangan pernikahan ${esc(couple)}"><meta property="og:description" content="Untuk ${esc(guest.name)}. ${longDate(first.date)}${d.city ? `, ${esc(d.city)}` : ''}."><meta property="og:image" content="${esc(share)}">`;
  const config = {
    key: guest.key, preview: preview !== null, door: planOf(options.plan).door, starts: startsAt(first), name: guest.name, group: guest.groupName, seats: guest.seats,
    reply: guest.reply, coming: guest.coming, wish: guest.wish, canReply: takesReplies(d) && !guest.arrivedAt, opening,
    url: new URL(`/inv/${guest.key}`, env.siteUrl).href
  };
  const files = [...scripts, 'qrcode.js', 'inv.js'].map((file) => `<script src="${invitationAsset(file)}"></script>`).join('');
  return `${head(design, `Undangan pernikahan ${couple}`, meta)}<body${preview === 'open' ? ' class="open"' : ''}>
${gate}
<main>${sections.filter(Boolean).join('\n')}</main>
<script type="application/json" id="inv">${serializeJsonForScript(config)}</script>${files}</body></html>`;
}

/** The form a guest answers with; inv.js sends it and shows the pass afterwards. */
export function reply(guest: Guest, data: InvitationData) {
  const open = takesReplies(data);
  const until = data.replyUntil;
  if (!open && !guest.reply) return `<p>Batas waktu konfirmasi telah lewat. Silakan hubungi kedua mempelai secara langsung.</p>`;
  const no = guest.reply === 'no';
  return `<form class="rsvp"${guest.reply ? ' hidden' : ''}><p class="ask">Mohon kabari kami${until ? ` sebelum ${longDate(until)} berakhir` : ' apabila Anda dapat hadir'}.</p><fieldset><legend>Apakah Anda dapat hadir?</legend><label class="pick"><input type="radio" name="yes" id="yes"${no ? '' : ' checked'}><span>Dengan senang hati</span></label><label class="pick"><input type="radio" name="yes" id="no"${no ? ' checked' : ''}><span>Belum bisa hadir</span></label></fieldset>
<div data-count${no ? ' hidden' : ''}><span class="lab">Jumlah yang hadir</span><div class="step"><button type="button" aria-label="Kurangi" data-less>−</button><b aria-live="polite" data-n>${guest.coming || guest.seats}</b><button type="button" aria-label="Tambah" data-more>+</button></div><p class="note">Undangan ini berlaku untuk ${guest.seats} orang.</p></div>
<label><span class="lab">Ucapan dan doa</span><textarea id="wish" maxlength="500" placeholder="Tulis ucapan Anda untuk kedua mempelai">${esc(guest.wish)}</textarea></label><p class="oops" role="alert" hidden></p><p class="note">Nama dan ucapan Anda tampil di undangan ini. <a href="/id/privacy-policy" target="_blank" rel="noopener">Privasi</a></p><button class="go">Kirim</button></form><div class="pass" hidden></div>`;
}
