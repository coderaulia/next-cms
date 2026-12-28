import type { InvitationDesign } from '@/config/invitation-designs';
import type { AlbumKind, FontSetId, InvitationLanguage, TuneId } from '@/config/invitation-options';
import type { InvitationPlanId } from '@/config/invitation-plans';

export const timeZones = { WIB: 'Asia/Jakarta', WITA: 'Asia/Makassar', WIT: 'Asia/Jayapura' } as const;
export type Zone = keyof typeof timeZones;

export type InvitationPerson = { short: string; full: string; parents: string; photo: string };
export type InvitationEvent = {
  title: string;
  /** Local date and times at the place, e.g. 2027-06-12, 08:00 and 10:00 */
  date: string;
  from: string;
  to: string;
  zone: Zone;
  place: string;
  address: string;
  map: string;
};

/** Everything a couple can fill in. An empty list or text leaves its section out of the invitation. */
export type InvitationData = {
  design: InvitationDesign;
  bride: InvitationPerson;
  groom: InvitationPerson;
  /** Above the portraits, in the designs that have a heading there (Renda and its other looks). Empty: our words */
  coupleTitle: string;
  city: string;
  photo: string;
  /** `{tamu}` becomes the guest's name */
  welcome: string;
  verse: string;
  verseSource: string;
  events: InvitationEvent[];
  stories: { year: string; title: string; text: string; photo: string }[];
  questions: { question: string; answer: string }[];
  gallery: string[];
  dressText: string;
  dressColors: { name: string; color: string }[];
  dressNote: string;
  giftText: string;
  gifts: { bank: string; number: string; name: string }[];
  film: string;
  live: string;
  notes: { title: string; text: string }[];
  thanks: string;
  /** Last day guests can answer. Empty means no limit. */
  replyUntil: string;
  /** A few words at the reply, for example that only the invited person can come. alone: only on links for one person */
  /** Sent with each guest's link on WhatsApp. Empty: our own, see `messageFor` */
  message: string;
  replyNote: { on: boolean; text: string; who: 'alone' | 'all' };
  /** Of every word we write on the page. What the couple typed stays as it is. */
  language: InvitationLanguage;
  fonts: FontSetId;
  /** Photos in the story. Without them it is a timeline of texts. */
  storyPhotos: boolean;
  /** shared: guests see each other's photos too, not only the couple */
  booth: { on: boolean; shared: boolean };
  /** ours: `tune`; own: the MP3 at `url`, called `name`, from second `start`; none: no music and no button */
  music: { kind: 'ours' | 'own' | 'none'; tune: TuneId; url: string; name: string; start: number };
};

/** A photo that a guest sent from the photobooth. */
export type AlbumPhoto = { id: string; url: string; name: string; kind: AlbumKind; hidden: boolean; createdAt: string };

/** draft: being filled in; waiting: ordered, not paid yet; live: paid and published by an admin */
export type InvitationStatus = 'draft' | 'waiting' | 'live';

export type Invitation = {
  id: string;
  customerId: string | null;
  title: string;
  status: InvitationStatus;
  plan: InvitationPlanId;
  onlineUntil: string;
  doorKey: string;
  data: InvitationData;
  orderedAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InvitationCustomer = { id: string; name: string; email: string; phone: string; blocked: boolean; createdAt: string };

export type InvitationGuest = {
  id: string;
  invitationId: string;
  key: string;
  name: string;
  seats: number;
  groupName: string;
  phone: string;
  sentAt: string | null;
  openedAt: string | null;
  reply: string | null;
  coming: number;
  repliedAt: string | null;
  wish: string;
  wishHidden: boolean;
  arrivedAt: string | null;
  arrived: number;
  createdAt: string;
};

export type InvitationSummary = Omit<Invitation, 'data'> & {
  date: string;
  /** On top of the price, see `paymentDigits`; 0 before ordering */
  digits: number;
  guests: number;
  replied: number;
  coming: number;
  customer: InvitationCustomer | null;
};

export type GuestInput = Pick<InvitationGuest, 'name' | 'seats' | 'groupName' | 'phone'>;

export const maxSeats = 20;

const person = { short: '', full: '', parents: '', photo: '' };

export const emptyInvitation: InvitationData = {
  design: 'renda',
  bride: person,
  groom: person,
  coupleTitle: '',
  city: '',
  photo: '',
  welcome:
    'Dengan memohon rahmat Allah, kami mengundang {tamu} untuk hadir di hari kami memulai hidup bersama.',
  verse:
    '“Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya.”',
  verseSource: 'Ar-Rum 21',
  events: [{ title: 'Akad Nikah', date: '', from: '08:00', to: '10:00', zone: 'WIB', place: '', address: '', map: '' }],
  stories: [],
  questions: [],
  gallery: [],
  dressText: '',
  dressColors: [],
  dressNote: '',
  giftText: 'Kehadiran dan doa Anda adalah hadiah terindah. Apabila ingin mengirim tanda kasih:',
  gifts: [],
  film: '',
  live: '',
  notes: [],
  thanks: 'Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir.',
  replyUntil: '',
  message: '',
  replyNote: { on: false, text: '', who: 'alone' },
  language: 'id',
  fonts: 'own',
  storyPhotos: false,
  booth: { on: true, shared: false },
  music: { kind: 'ours', tune: 'canon', url: '', name: '', start: 0 }
};

/** Invitations from before these choices existed stay as they were. */
export function withNewChoices(data: Partial<InvitationData>): InvitationData {
  return {
    ...emptyInvitation,
    booth: { on: false, shared: false },
    storyPhotos: Boolean(data.stories?.some((story) => story.photo)),
    ...data
  };
}

/** The short code in the WhatsApp message of an order, and in the admin. */
export const orderCode = (id: string) => id.slice(0, 8).toUpperCase();

/** Every picture an invitation uses. */
export const picturesOf = (data: InvitationData) =>
  Array.from(
    new Set([data.photo, data.bride.photo, data.groom.photo, ...data.stories.map((story) => story.photo), ...data.gallery].filter(Boolean))
  );
