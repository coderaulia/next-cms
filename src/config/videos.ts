import { defineCopy } from '@/i18n/pageCopy';

type VideoKind = 'promo' | 'education' | 'explainer';
type Both = { en: string; id: string };
type VideoSample = { brand: string; kind: VideoKind; seconds: number; demo: boolean; title: Both; style?: Both };

/**
 * The sample videos on the marketing videos page. Each one is public/videos/<slug>.mp4 with a cover <slug>.jpg.
 * The videos themselves are in Indonesian. `style` names the look of a video, since no two share one. `demo` marks a brand we made up: it must always be labelled as one.
 */
export const videoSamples = {
  'kopi-rentak': { brand: 'Kopi Rentak', kind: 'education', seconds: 30, demo: true, title: { en: 'Why is my coffee bitter?', id: 'Kopimu pahit?' } },
  'adem-ac': { brand: 'Adem AC', kind: 'education', seconds: 29, demo: true, title: { en: 'Set to 16°, so why is it still hot?', id: 'Sudah 16°, kok masih panas?' } },
  'marketplace-fees': { brand: 'Vanaila', kind: 'promo', seconds: 28, demo: false, title: { en: 'Busy shop. Where’s the profit?', id: 'Tokonya ramai. Untungnya ke mana?' }, style: { en: 'Shop receipt', id: 'Struk kasir' } },
  'spreadsheet-check': { brand: 'Vanaila', kind: 'education', seconds: 28, demo: false, title: { en: 'Is the total right?', id: 'Totalnya benar?' }, style: { en: 'Maths test', id: 'Kertas ulangan' } },
  'check-the-sender': { brand: 'Vanaila', kind: 'education', seconds: 41, demo: false, title: { en: 'Which email is the real one?', id: 'Mana email yang asli?' }, style: { en: 'Newspaper', id: 'Koran' } },
  'choosing-applicants': { brand: 'Vanaila', kind: 'education', seconds: 43, demo: false, title: { en: 'Three applicants. Pick one.', id: 'Tiga pelamar. Pilih satu.' }, style: { en: 'Retro game', id: 'Game retro' } },
  'teach-once': { brand: 'Vanaila', kind: 'explainer', seconds: 41, demo: false, title: { en: 'Record it once.', id: 'Rekam sekali.' }, style: { en: '70s cassette', id: 'Kaset tahun 70-an' } },
  'late-night-chat': { brand: 'Vanaila', kind: 'explainer', seconds: 30, demo: false, title: { en: 'A customer asks at 23.47.', id: 'Pembeli bertanya jam 23.47.' }, style: { en: 'Night street', id: 'Jalanan malam' } }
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
    style: (name: string) => `Style: ${name}`,
    kinds: { promo: 'Promo', education: 'Education', explainer: 'Product explainer' } satisfies Record<VideoKind, string>,
    heading: 'One brand. Six different looks.',
    lead: 'We made all six for Vanaila, each with its own colours, type, motion and music. They are in Indonesian.'
  },
  id: {
    play: (title: string) => `Putar video: ${title}`,
    close: 'Tutup',
    seconds: (count: number) => `${count} detik`,
    demo: 'Merek contoh',
    style: (name: string) => `Gaya: ${name}`,
    kinds: { promo: 'Promo', education: 'Edukasi', explainer: 'Penjelasan produk' } satisfies Record<VideoKind, string>,
    heading: 'Satu brand. Enam gaya berbeda.',
    lead: 'Semuanya kami buat untuk Vanaila. Warna, huruf, gerakan, dan musiknya berbeda di setiap video.'
  }
});
