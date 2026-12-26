import { defineCopy } from '@/i18n/pageCopy';

type VideoKind = 'promo' | 'education' | 'explainer';
type Both = { en: string; id: string };
type VideoSample = { brand: string; kind: VideoKind; seconds: number; added: string; demo: boolean; title: Both; style?: Both; english?: boolean };

/**
 * The sample videos on the marketing videos page. Each one is public/videos/<slug>.mp4 with a cover <slug>.jpg.
 * The videos themselves are in Indonesian, except the ones marked `english`, which the English home page shows. `style` names the look of a video, since no two share one. `demo` marks a brand we made up: it must always be labelled as one.
 */
export const videoSamples = {
  'kopi-rentak': { brand: 'Kopi Rentak', kind: 'education', seconds: 30, added: '2026-12-23', demo: true, title: { en: 'Why is my coffee bitter?', id: 'Kopimu pahit?' } },
  'adem-ac': { brand: 'Adem AC', kind: 'education', seconds: 29, added: '2026-12-23', demo: true, title: { en: 'Set to 16°, so why is it still hot?', id: 'Sudah 16°, kok masih panas?' } },
  'playable-websites': { brand: 'Vanaila', kind: 'promo', seconds: 38, added: '2026-12-26', demo: false, title: { en: 'Websites you can play with.', id: 'Website yang bisa dimainkan.' }, style: { en: 'Live demo', id: 'Demo langsung' } },
  'own-shop': { brand: 'Vanaila', kind: 'education', seconds: 38, added: '2026-12-26', demo: false, title: { en: 'A busy stall that isn’t yours.', id: 'Lapak ini ramai. Tapi bukan milik Anda.' }, style: { en: '3D town', id: 'Kota 3D' } },
  'one-team': { brand: 'Vanaila', kind: 'education', seconds: 56, added: '2026-12-26', demo: false, title: { en: 'Influencers or reviews?', id: 'Influencer atau ulasan?' }, style: { en: '70s sports poster', id: 'Poster olahraga 70-an' } },
  'buyers-investigate': { brand: 'Vanaila', kind: 'education', seconds: 42, added: '2026-12-26', demo: false, title: { en: 'Buyers investigate first.', id: 'Pembeli menyelidiki dulu.' }, style: { en: 'Detective film', id: 'Film detektif' } },
  'marketplace-fees': { brand: 'Vanaila', kind: 'promo', seconds: 28, added: '2026-12-24', demo: false, title: { en: 'Busy shop. Where’s the profit?', id: 'Tokonya ramai. Untungnya ke mana?' }, style: { en: 'Shop receipt', id: 'Struk kasir' } },
  'spreadsheet-check': { brand: 'Vanaila', kind: 'education', seconds: 28, added: '2026-12-24', demo: false, title: { en: 'Is the total right?', id: 'Totalnya benar?' }, style: { en: 'Maths test', id: 'Kertas ulangan' } },
  'check-the-sender': { brand: 'Vanaila', kind: 'education', seconds: 41, added: '2026-12-23', demo: false, title: { en: 'Which email is the real one?', id: 'Mana email yang asli?' }, style: { en: 'Newspaper', id: 'Koran' } },
  'choosing-applicants': { brand: 'Vanaila', kind: 'education', seconds: 43, added: '2026-12-23', demo: false, title: { en: 'Three applicants. Pick one.', id: 'Tiga pelamar. Pilih satu.' }, style: { en: 'Retro game', id: 'Game retro' } },
  'teach-once': { brand: 'Vanaila', kind: 'explainer', seconds: 41, added: '2026-12-24', demo: false, title: { en: 'Record it once.', id: 'Rekam sekali.' }, style: { en: '70s cassette', id: 'Kaset tahun 70-an' } },
  'late-night-chat': { brand: 'Vanaila', kind: 'explainer', seconds: 30, added: '2026-12-24', demo: false, title: { en: 'A customer asks at 23.47.', id: 'Pembeli bertanya jam 23.47.' }, style: { en: 'Night street', id: 'Jalanan malam' } },
  'shop-at-night': { brand: 'Vanaila', kind: 'explainer', seconds: 30, added: '2026-12-25', demo: false, english: true, title: { en: 'A customer asks at 23:47.', id: 'Pembeli bertanya jam 23.47.' }, style: { en: 'Night street', id: 'Jalanan malam' } },
  'copy-paste': { brand: 'Vanaila', kind: 'education', seconds: 29, added: '2026-12-25', demo: false, english: true, title: { en: 'Copy. Paste. Repeat.', id: 'Salin. Tempel. Ulangi.' }, style: { en: 'Toy factory', id: 'Pabrik mainan' } },
  'order-ready': { brand: 'Vanaila', kind: 'promo', seconds: 30, added: '2026-12-25', demo: false, english: true, title: { en: 'Is my order ready yet?', id: 'Pesananku sudah siap?' }, style: { en: 'Paper cut-out', id: 'Potongan kertas' } },
  'name-taken': { brand: 'Vanaila', kind: 'education', seconds: 30, added: '2026-12-25', demo: false, english: true, title: { en: 'Is your business name taken?', id: 'Nama bisnismu sudah dipakai?' }, style: { en: 'Office forms', id: 'Formulir kantor' } }
} as const satisfies Record<string, VideoSample>;

export type VideoSlug = keyof typeof videoSamples;

const slugs = Object.keys(videoSamples) as VideoSlug[];
export const demoVideos = slugs.filter((slug) => videoSamples[slug].demo);
export const ownVideos = slugs.filter((slug) => !videoSamples[slug].demo && !('english' in videoSamples[slug]));
/** The four on the home page, in the language of the page. */
export const homeVideos: Record<'en' | 'id', readonly VideoSlug[]> = {
  en: ['shop-at-night', 'copy-paste', 'order-ready', 'name-taken'],
  id: ['late-night-chat', 'marketplace-fees', 'choosing-applicants', 'teach-once']
};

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
    heading: 'One brand. Ten different looks.',
    lead: 'We made all ten for Vanaila, each with its own colours, type, motion and music. They are in Indonesian.'
  },
  id: {
    play: (title: string) => `Putar video: ${title}`,
    close: 'Tutup',
    seconds: (count: number) => `${count} detik`,
    demo: 'Merek contoh',
    style: (name: string) => `Gaya: ${name}`,
    kinds: { promo: 'Promo', education: 'Edukasi', explainer: 'Penjelasan produk' } satisfies Record<VideoKind, string>,
    heading: 'Satu brand. Sepuluh gaya berbeda.',
    lead: 'Semuanya kami buat untuk Vanaila. Warna, huruf, gerakan, dan musiknya berbeda di setiap video.'
  }
});
