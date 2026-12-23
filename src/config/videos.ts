import { defineCopy } from '@/i18n/pageCopy';

type VideoKind = 'launch' | 'promo' | 'education' | 'explainer';
type VideoSample = { brand: string; kind: VideoKind; seconds: number; demo: boolean; title: { en: string; id: string } };

/**
 * The sample videos on the marketing videos page. Each one is public/videos/<slug>.mp4 with a cover <slug>.jpg.
 * The videos themselves are in Indonesian. `demo` marks a brand we made up: it must always be labelled as one.
 */
export const videoSamples = {
  'kopi-rentak': { brand: 'Kopi Rentak', kind: 'education', seconds: 30, demo: true, title: { en: 'Why is my coffee bitter?', id: 'Kopimu pahit?' } },
  'adem-ac': { brand: 'Adem AC', kind: 'education', seconds: 29, demo: true, title: { en: 'Set to 16°, so why is it still hot?', id: 'Sudah 16°, kok masih panas?' } },
  'website-launch': { brand: 'Vanaila', kind: 'launch', seconds: 27, demo: false, title: { en: 'Our old website has retired.', id: 'Website lama kami resmi pensiun.' } },
  'business-tool': { brand: 'Vanaila', kind: 'promo', seconds: 18, demo: false, title: { en: 'Your spreadsheet can’t keep up.', id: 'Spreadsheet Anda sudah kewalahan.' } },
  'check-the-sender': { brand: 'Vanaila', kind: 'education', seconds: 55, demo: false, title: { en: 'Which email is the real one?', id: 'Mana email yang asli?' } },
  'online-shop': { brand: 'Vanaila', kind: 'promo', seconds: 21, demo: false, title: { en: 'Stop selling one chat at a time.', id: 'Berhenti jualan satu chat demi satu chat.' } },
  'choosing-applicants': { brand: 'Vanaila', kind: 'education', seconds: 58, demo: false, title: { en: 'Three applicants. Pick one.', id: 'Tiga pelamar. Pilih satu.' } },
  'ai-for-business': { brand: 'Vanaila', kind: 'explainer', seconds: 29, demo: false, title: { en: 'The same tasks, every day.', id: 'Tugas yang sama. Setiap hari.' } }
} as const satisfies Record<string, VideoSample>;

export type VideoSlug = keyof typeof videoSamples;

const slugs = Object.keys(videoSamples) as VideoSlug[];
export const demoVideos = slugs.filter((slug) => videoSamples[slug].demo);
export const ownVideos = slugs.filter((slug) => !videoSamples[slug].demo);

export const videoFile = (slug: VideoSlug) => `/videos/${slug}.mp4`;
export const videoCover = (slug: VideoSlug) => `/videos/${slug}.jpg`;

export const videosCopy = defineCopy({
  en: {
    play: (title: string) => `Play video: ${title}`,
    close: 'Close',
    seconds: (count: number) => `${count} seconds`,
    demo: 'Demo brand',
    own: 'Made for Vanaila',
    kinds: { launch: 'Launch', promo: 'Promo', education: 'Education', explainer: 'Product explainer' } satisfies Record<VideoKind, string>,
    heading: 'Launch it. Promote it. Explain it.',
    lead: 'Six videos we made for our own business. They are in Indonesian.'
  },
  id: {
    play: (title: string) => `Putar video: ${title}`,
    close: 'Tutup',
    seconds: (count: number) => `${count} detik`,
    demo: 'Merek contoh',
    own: 'Dibuat untuk Vanaila',
    kinds: { launch: 'Peluncuran', promo: 'Promo', education: 'Edukasi', explainer: 'Penjelasan produk' } satisfies Record<VideoKind, string>,
    heading: 'Luncurkan. Promosikan. Jelaskan.',
    lead: 'Enam video buatan kami untuk bisnis kami sendiri.'
  }
});
