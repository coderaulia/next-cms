import { planOf } from '@/config/invitation-plans';
import type { InvitationDesign } from '@/config/invitation-designs';
import { fontSets, type FontSetId, type InvitationLanguage } from '@/config/invitation-options';
import { wordsFor } from '@/content/invitationPage';
import { env } from '@/services/env';
import { serializeJsonForScript } from '@/services/requestSecurity';

import { takesReplies, type Wish } from './store';
import { timeZones, type AlbumPhoto, type Invitation, type InvitationData, type InvitationEvent, type InvitationGuest } from './types';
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

/** "Sabtu, 12 Juni 2027" or "Saturday, 12 June 2027" */
export function longDate(date: string, language: InvitationLanguage = 'id') {
  const parts = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('weekday')}, ${get('day')} ${get('month')} ${get('year')}`;
}

/** "08.00 sampai 10.00 WIB" or "08:00 to 10:00 WIB" */
export const clock = (time: string, language: InvitationLanguage) => (language === 'en' ? time : time.replace(':', '.'));
export const hours = (event: InvitationEvent, language: InvitationLanguage) =>
  `${clock(event.from, language)} ${wordsFor(language).to} ${clock(event.to, language)} ${event.zone}`;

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
const ownFonts: Record<InvitationDesign, string> = {
  renda: 'Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500',
  melati: 'Italiana&family=Albert+Sans:wght@350;450;500',
  truntum: 'Bellefair&family=Instrument+Sans:wght@400;450;500',
  temu: 'Urbanist:wght@300;450;550;650'
};

/** How large the letters of each design's own title font look: another font is scaled to look the same. */
const ownScale: Record<InvitationDesign, number> = { renda: 1.1, melati: 1, truntum: 1, temu: 0.9 };

/**
 * A chosen font set replaces the design's variables. `--hs` scales titles, `--hi` is their font-style; every design's
 * stylesheet multiplies its title sizes with `--hs`. `data-fonts` is there for the few rules one design needs besides.
 */
function lettersOf(design: InvitationDesign, fonts: FontSetId): { query: string; attrs: string } {
  if (fonts === 'own') return { query: ownFonts[design], attrs: ' data-fonts="own"' };
  const set = fontSets[fonts];
  const style = `--head:${set.head};--body:${set.body};--caps:${set.caps};--hs:${(set.scale / ownScale[design]).toFixed(2)};--hi:${set.headStyle ?? 'normal'}`;
  return { query: set.google, attrs: ` data-fonts="${fonts}" style="${esc(style)}"` };
}

type Look = { design: InvitationDesign; fonts?: FontSetId; language?: InvitationLanguage; styles?: string[] };
const head = ({ design, fonts = 'own', language = 'id', styles = [] }: Look, title: string, extra = '') => `<!DOCTYPE html><html lang="${language}"${lettersOf(design, fonts).attrs}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title>${extra}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${lettersOf(design, fonts).query.replace(/&/g, '&amp;')}&amp;display=swap">
<link rel="stylesheet" href="${invitationAsset('base.css')}"><link rel="stylesheet" href="${invitationAsset(`${design}.css`)}">${styles.map((file) => `<link rel="stylesheet" href="${invitationAsset(file)}">`).join('')}</head>`;

/** What people see instead of an invitation: a changed link, or one that is not open yet or no longer. */
export function renderClosed(title: string, text: string, look: Look = { design: 'renda' }) {
  const seal = look.design === 'renda' ? '<img src="/invitations/renda/seal.webp" alt="">' : '';
  return `${head(look, title)}<body class="bad"><div class="lost">${seal}<h1>${esc(title)}</h1><p>${esc(text)}</p></div></body></html>`;
}

/**
 * A draft is shown while it is still being filled in: missing names get stand-ins, rows without their main text stay
 * out. A published invitation has everything (`invitationProblems`), so for guests this changes nothing.
 */
export function ready(data: InvitationData): InvitationData {
  const w = wordsFor(data.language);
  const name = (person: InvitationData['bride'], standIn: string) => ({
    ...person,
    short: person.short.trim() || person.full.trim().split(/\s+/)[0] || standIn,
    full: person.full.trim() || person.short.trim() || standIn
  });
  const soon = new Date(Date.now() + 180 * 86_400_000).toISOString().slice(0, 10);
  const events = data.events.length ? data.events : [{ title: '', date: '', from: '08:00', to: '10:00', zone: 'WIB' as const, place: '', address: '', map: '' }];
  return {
    ...data,
    bride: name(data.bride, w.bride),
    groom: name(data.groom, w.groom),
    events: events.map((event) => ({ ...event, title: event.title.trim() || w.event, date: event.date || soon, place: event.place.trim() || w.place })),
    // Without photos the story is a timeline of texts.
    stories: data.stories
      .map((story) => (data.storyPhotos ? story : { ...story, photo: '' }))
      .filter((story) => story.title.trim() || story.text.trim() || story.photo),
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
/** The photos of the photobooth: those this guest may see, their own, and how many they can still send. */
export type Album = { photos: AlbumPhoto[]; mine: AlbumPhoto[]; left: number };
export const noAlbum: Album = { photos: [], mine: [], left: 0 };
export type Design = (invitation: Page, guest: Guest, wishes: Wish[], preview?: PreviewMode, album?: Album) => string;

/** Large names stay on one line: long ones get smaller. `fits` is how many letters fit at the full size. */
export const nameSize = (length: number, fits: number, vw: number, px: number) => {
  const k = Math.min(1, fits / length);
  return `font-size:calc(min(${(vw * k).toFixed(2)}vw,${(px * k).toFixed(1)}px)*var(--hs,1))`;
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
  const w = wordsFor(options.data.language);
  const { design, data: d, guest, preview, gate, sections, scripts = [], opening = 2700 } = options;
  const couple = `${d.bride.short} & ${d.groom.short}`;
  const first = d.events[0];
  const share = new URL(d.photo || `/invitations/${design}/share.jpg`, env.siteUrl).href;
  const meta = `<meta property="og:type" content="website"><meta property="og:title" content="${w.wedding} ${esc(couple)}"><meta property="og:description" content="${w.forGuest} ${esc(guest.name)}. ${longDate(first.date, d.language)}${d.city ? `, ${esc(d.city)}` : ''}."><meta property="og:image" content="${esc(share)}">`;
  const config = {
    key: guest.key, preview: preview !== null, door: planOf(options.plan).door, starts: startsAt(first), name: guest.name, group: guest.groupName, seats: guest.seats,
    reply: guest.reply, coming: guest.coming, wish: guest.wish, canReply: takesReplies(d) && !guest.arrivedAt, opening,
    url: new URL(`/inv/${guest.key}`, env.siteUrl).href, words: w.script,
    music: d.music.kind === 'own' && !d.music.url ? { ...d.music, kind: 'ours' as const } : d.music
  };
  const files = [...scripts, 'qrcode.js', d.music.kind !== 'none' && 'music.js', 'inv.js', d.booth.on && 'booth.js']
    .filter((file) => typeof file === 'string')
    .map((file) => `<script src="${invitationAsset(file)}"></script>`).join('');
  return `${head({ design, fonts: d.fonts, language: d.language, styles: d.booth.on ? ['booth.css'] : [] }, `${w.wedding} ${couple}`, meta)}<body${preview === 'open' ? ' class="open"' : ''}>
${gate}
<main>${sections.filter(Boolean).join('\n')}</main>
<script type="application/json" id="inv">${serializeJsonForScript(config)}</script>${files}</body></html>`;
}

/** The form a guest answers with; inv.js sends it and shows the pass afterwards. */
export function reply(guest: Guest, data: InvitationData, preview: PreviewMode = null) {
  const w = wordsFor(data.language).reply;
  const open = takesReplies(data);
  if (!open && !guest.reply) return `<p>${w.closed}</p>`;
  const no = guest.reply === 'no';
  const { on, text, who } = data.replyNote;
  // The couple always sees it in the preview, where the guest is made up.
  const note = on && text.trim() && (who === 'all' || guest.seats === 1 || preview) ? `<p class="kind">${lines(text.trim())}</p>` : '';
  const privacy = data.language === 'en' ? '/privacy-policy' : '/id/privacy-policy';
  return `${note}<form class="rsvp"${guest.reply ? ' hidden' : ''}><p class="ask">${data.replyUntil ? w.askUntil(longDate(data.replyUntil, data.language)) : w.ask}</p><fieldset><legend>${w.question}</legend><label class="pick"><input type="radio" name="yes" id="yes"${no ? '' : ' checked'}><span>${w.yes}</span></label><label class="pick"><input type="radio" name="yes" id="no"${no ? ' checked' : ''}><span>${w.no}</span></label></fieldset>
<div data-count${no ? ' hidden' : ''}><span class="lab">${w.count}</span><div class="step"><button type="button" aria-label="${w.less}" data-less>−</button><b aria-live="polite" data-n>${guest.coming || guest.seats}</b><button type="button" aria-label="${w.more}" data-more>+</button></div><p class="note">${w.seats(guest.seats)}</p></div>
<label><span class="lab">${w.wish}</span><textarea id="wish" maxlength="500" placeholder="${w.wishHint}">${esc(guest.wish)}</textarea></label><p class="oops" role="alert" hidden></p><p class="note">${w.privacy} <a href="${privacy}" target="_blank" rel="noopener">${w.privacyLink}</a></p><button class="go">${w.send}</button></form><div class="pass" hidden></div>`;
}
