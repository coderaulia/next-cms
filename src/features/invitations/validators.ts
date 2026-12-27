import { z } from 'zod';

import { invitationDesignIds } from '@/config/invitation-designs';
import { fontSetIds, invitationLanguages, tuneIds } from '@/config/invitation-options';

import { maxSeats, withNewChoices, type GuestInput, type Invitation, type InvitationData } from './types';

const text = (max: number) => z.string().max(max);
/** Pictures go into the page's styles, so only plain addresses are let through. */
const picture = z.union([z.literal(''), z.string().max(600).regex(/^(https:\/\/|\/(?!\/))[^\s"'()<>\\]+$/)]);
const isDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};
const date = z.union([z.literal(''), z.string().regex(/^20\d{2}-\d{2}-\d{2}$/).refine(isDate)]);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const person = z.object({ short: text(30), full: text(80), parents: text(160), photo: picture });

// Unfinished work can be saved, so empty fields are fine here. `invitationProblems` says what is still needed.
const invitation = z.object({
  design: z.enum(invitationDesignIds),
  bride: person,
  groom: person,
  coupleTitle: text(60),
  city: text(60),
  photo: picture,
  welcome: text(500),
  verse: text(600),
  verseSource: text(80),
  events: z
    .array(
      z.object({
        title: text(60), date, from: time, to: time, zone: z.enum(['WIB', 'WITA', 'WIT']),
        place: text(100), address: text(200), map: text(600)
      })
    )
    .max(6),
  stories: z.array(z.object({ year: text(20), title: text(60), text: text(300), photo: picture })).max(12),
  questions: z.array(z.object({ question: text(90), answer: text(60) })).max(8),
  gallery: z.array(picture).max(60),
  dressText: text(300),
  dressColors: z.array(z.object({ name: text(30), color: z.string().regex(/^#[0-9a-f]{6}$/i) })).max(6),
  dressNote: text(200),
  giftText: text(300),
  gifts: z.array(z.object({ bank: text(40), number: text(40), name: text(80) })).max(4),
  film: text(600),
  live: text(600),
  notes: z.array(z.object({ title: text(40), text: text(200) })).max(10),
  thanks: text(300),
  replyUntil: date,
  message: text(2500),
  replyNote: z.object({ on: z.boolean(), text: text(400), who: z.enum(['alone', 'all']) }),
  language: z.enum(invitationLanguages),
  fonts: z.enum(fontSetIds),
  storyPhotos: z.boolean(),
  booth: z.object({ on: z.boolean(), shared: z.boolean() }),
  music: z.object({ kind: z.enum(['ours', 'own', 'none']), tune: z.enum(tuneIds), url: picture, name: text(120), start: z.number().int().min(0).max(1200) })
});

export function validateInvitation(value: unknown): InvitationData | null {
  // A form that was open before an update of the website does not send the newer choices.
  const result = invitation.safeParse(value && typeof value === 'object' ? withNewChoices(value) : value);
  return result.success ? result.data : null;
}

const hosts = {
  film: ['youtube.com', 'youtu.be', 'vimeo.com', 'drive.google.com', 'instagram.com', 'tiktok.com'],
  live: ['youtube.com', 'youtu.be', 'instagram.com', 'tiktok.com', 'facebook.com', 'zoom.us', 'meet.google.com'],
  map: ['maps.app.goo.gl', 'maps.google.com', 'waze.com', 'google.com', 'google.co.id']
};

/**
 * Customers write these links and they open from our address, so only the well-known services are let through.
 * Returns the address to use, or '' when it is empty or not one of them.
 */
export function safeLink(value: string, kind: keyof typeof hosts): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return '';
  }
  if (url.protocol !== 'https:' || url.username || url.port) return '';
  const host = url.hostname.replace(/^www\./, '');
  // google.com also forwards to any other site, except under /maps
  if (/^google\./.test(host) && !url.pathname.startsWith('/maps')) return '';
  return hosts[kind].some((allowed) => host === allowed || host.endsWith(`.${allowed}`)) ? url.href : '';
}

export type InvitationProblem = 'names' | 'welcome' | 'event' | 'map' | 'gift' | 'film' | 'live';

/** What still has to be filled in or put right before an invitation can be ordered or stay published. */
export function invitationProblems(data: InvitationData): InvitationProblem[] {
  const blank = (...values: string[]) => values.some((value) => !value.trim());
  const found: InvitationProblem[] = [];
  if (blank(data.bride.short, data.bride.full, data.groom.short, data.groom.full)) found.push('names');
  if (blank(data.welcome)) found.push('welcome');
  if (!data.events.length || data.events.some((event) => blank(event.title, event.date, event.place))) found.push('event');
  if (data.events.some((event) => event.map.trim() && !safeLink(event.map, 'map'))) found.push('map');
  if (data.gifts.some((gift) => blank(gift.bank, gift.number, gift.name))) found.push('gift');
  if (data.film.trim() && !safeLink(data.film, 'film')) found.push('film');
  if (data.live.trim() && !safeLink(data.live, 'live')) found.push('live');
  return found;
}

/**
 * Why an invitation may not be online like this, or null. An admin can publish in spite of problems (`override`), but
 * not without a date: guests would see a made-up one. After that only new problems are refused, so it can still be edited.
 */
export function liveRefusal(before: Pick<Invitation, 'status' | 'data'>, data: InvitationData, override: boolean): 'incomplete' | 'date' | null {
  const known = before.status === 'live' ? invitationProblems(before.data) : [];
  const undated = (item: InvitationData) => !item.events.length || item.events.some((event) => !event.date);
  if (undated(data) && !(before.status === 'live' && undated(before.data))) return override ? 'date' : 'incomplete';
  return override || invitationProblems(data).every((problem) => known.includes(problem)) ? null : 'incomplete';
}

/**
 * Once published, the couple and the days are fixed for the customer: one payment is for one wedding.
 * Texts, photos, times and places can still change.
 */
export function sameWedding(before: InvitationData, after: InvitationData) {
  const who = (data: InvitationData) =>
    JSON.stringify([data.bride.short, data.bride.full, data.groom.short, data.groom.full, data.events.map((event) => event.date)]);
  return who(before) === who(after);
}

/** "0812-3456 789" becomes "628123456789", which is what WhatsApp links need. */
export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 16) return '';
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('8') ? `62${digits}` : digits;
}

const guest = z.object({
  name: z.string().trim().min(1).max(80),
  seats: z.number().int().min(1).max(maxSeats),
  groupName: z.string().trim().max(40).default(''),
  phone: z.string().max(24).default('').transform(normalizePhone)
});

export function validateGuests(value: unknown): GuestInput[] | null {
  const result = z.array(guest).min(1).max(1000).safeParse(value);
  return result.success ? result.data : null;
}

export function validateGuest(value: unknown): GuestInput | null {
  const result = guest.safeParse(value);
  return result.success ? result.data : null;
}

export type ReplyInput = { yes: boolean; coming: number; wish: string };

/** The number of people is checked again in the database, against the seats of this guest. */
export function validateReply(value: unknown): ReplyInput | null {
  const result = z
    .object({ yes: z.boolean(), coming: z.number().int().min(0).max(maxSeats), wish: z.string().trim().max(500) })
    .safeParse(value);
  if (!result.success) return null;
  const { yes, coming, wish } = result.data;
  if (yes && coming < 1) return null;
  return { yes, coming: yes ? coming : 0, wish };
}

const password = z.string().min(8).max(200);
export const validatePassword = (value: unknown) => {
  const result = password.safeParse(value);
  return result.success ? result.data : null;
};

export type RegisterInput = { name: string; email: string; phone: string; password: string };

export function validateRegistration(value: unknown): RegisterInput | null {
  const result = z
    .object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
      phone: z.string().max(24).transform(normalizePhone).pipe(z.string().min(8)),
      password,
      // Accepting the terms and the privacy policy is a step of its own, never assumed.
      agree: z.literal(true)
    })
    .transform(({ name, email, phone, password }) => ({ name, email, phone, password }))
    .safeParse(value);
  return result.success ? result.data : null;
}
