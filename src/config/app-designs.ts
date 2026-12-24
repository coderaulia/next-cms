import type { Tone } from '@/components/brand';
import type { Locale } from '@/i18n/routing';

/** The app designs under /templates → Mobile apps, as phones on the mobile app page. Slugs must exist in the template registry. */
export type AppDesign = {
  slug: string;
  name: string;
  /** The colour behind the phone, and the screen on it, in the row of designs. */
  tone: Tone;
  screen: 1 | 2 | 3;
  trade: Record<Locale, string>;
  /** What a visitor can try in the design. */
  line: Record<Locale, string>;
};

export const appDesigns: AppDesign[] = [
  {
    slug: 'cuci-kilat',
    name: 'Cuci Kilat',
    tone: 'mango',
    screen: 2,
    trade: { en: 'Laundry', id: 'Laundry' },
    line: { en: 'Turn the dial and follow your clothes from wash to parcel.', id: 'Putar tombolnya dan ikuti cucian dari dicuci sampai dibungkus.' }
  },
  {
    slug: 'rute-sales',
    name: 'Rute',
    tone: 'coral',
    screen: 1,
    trade: { en: 'Field sales team', id: 'Tim sales lapangan' },
    line: { en: 'Switch off the signal. Every visit still gets saved.', id: 'Matikan sinyalnya. Setiap kunjungan tetap tersimpan.' }
  },
  {
    slug: 'giliran',
    name: 'Giliran',
    tone: 'plum',
    screen: 1,
    trade: { en: 'Clinic queue', id: 'Antrean klinik' },
    line: { en: 'Pull a queue ticket and see when to leave home.', id: 'Tarik nomor antrean dan lihat kapan harus berangkat.' }
  },
  {
    slug: 'pagi-panen',
    name: 'Pagi Panen',
    tone: 'pink',
    screen: 2,
    trade: { en: 'Vegetable farm', id: 'Kebun sayur' },
    line: { en: 'Pull vegetables from the soil into your crate.', id: 'Cabut sayur dari tanah, langsung masuk ke peti Anda.' }
  },
  {
    slug: 'buku-penghubung',
    name: 'Buku Penghubung',
    tone: 'violet',
    screen: 1,
    trade: { en: 'Kindergarten', id: 'Taman kanak-kanak' },
    line: { en: 'Turn the pages of a child’s day in a pop-up book.', id: 'Buka lembar demi lembar hari si kecil dalam buku pop-up.' }
  },
  {
    slug: 'potong-rapi',
    name: 'Potong Rapi',
    tone: 'sky',
    screen: 3,
    trade: { en: 'Barbershop', id: 'Barbershop' },
    line: { en: 'Try a haircut, see its price, then book a chair.', id: 'Coba potongan rambut, lihat harganya, lalu pesan kursi.' }
  }
];

/** One screen of the app, 390 × 844 at 1.5x. */
export const appScreen = (slug: string, screen: 1 | 2 | 3) => `/templates-static/apps/${slug}-${screen}.webp`;

/** The three phones in the hero. */
export const heroApps = ['pagi-panen', 'cuci-kilat', 'potong-rapi'] as const;
