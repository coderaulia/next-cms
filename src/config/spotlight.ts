import type { Locale } from '@/i18n/routing';

import { englishPagePrice, priceInMillions, servicePricesMillion } from './offers';

/** The five designs shown on other pages to lead visitors to /templates. Slugs must exist in the template registry. */
export const spotlightDesigns = [
  {
    slug: 'kantor-hukum',
    name: 'Kantor Hukum',
    image: '/templates-static/previews/kantor-hukum.jpg',
    trade: { en: 'Law firm', id: 'Kantor hukum' },
    line: {
      en: 'Tap a domino to see how a legal problem grows, and what it costs to stop it.',
      id: 'Ketuk satu domino, lihat masalah hukum merembet dan berapa biaya menghentikannya.'
    }
  },
  {
    slug: 'budi-mobil',
    name: 'Budi Mobil',
    image: '/templates-static/previews/budi-mobil-card.jpg',
    trade: { en: 'Car workshop', id: 'Bengkel mobil' },
    line: {
      en: 'Drag the car to its mileage and see which parts are worn, with the price.',
      id: 'Geser mobil sesuai kilometernya, lihat bagian yang aus beserta harganya.'
    }
  },
  {
    slug: 'satu-seragam',
    name: 'Satu Seragam',
    image: '/templates-static/previews/satu-seragam.jpg',
    trade: { en: 'Uniform maker', id: 'Konveksi seragam' },
    line: {
      en: 'Type a name, see it on the shirt and get the price for each piece.',
      id: 'Ketik nama usaha, lihat hasilnya di baju, dan langsung tahu harga per potong.'
    }
  },
  {
    slug: 'putar',
    name: 'Putar',
    image: '/templates-static/previews/putar.jpg',
    trade: { en: 'Pottery studio', id: 'Studio gerabah' },
    line: {
      en: 'Pull the clay into any shape, then book a class to make the real one.',
      id: 'Tarik tanah liatnya sampai berbentuk, lalu pesan kelas untuk membuat yang asli.'
    }
  },
  {
    slug: 'semalam',
    name: 'Semalam',
    image: '/templates-static/previews/semalam.jpg',
    trade: { en: 'Campsite', id: 'Tempat kemah' },
    line: {
      en: 'Scroll through one night from dusk to sunrise, then pick a date.',
      id: 'Gulir satu malam dari senja sampai matahari terbit, lalu pilih tanggal.'
    }
  }
] as const;

export type SpotlightSlug = (typeof spotlightDesigns)[number]['slug'];

/** The price line on a page that is in English for everyone. */
export const spotlightPriceIn = (locale: string) => `Landing pages from ${englishPagePrice(locale)(price)}`;

/** Five seconds of the design in use, without sound. */
export const spotlightClip = (slug: SpotlightSlug) => `/templates-static/previews/${slug}.mp4`;

const price = servicePricesMillion['service-website-development'];

export const spotlightCopy: Record<
  Locale,
  { heading: string; lead: string; price: string; choose: string; open: string; want: string; all: string; message: (name: string) => string }
> = {
  en: {
    heading: 'Websites your customers will play with.',
    lead: 'Pick a design. We put in your name, your words and your pictures.',
    price: `Landing pages from ${priceInMillions.en(price)}`,
    choose: 'Choose a design',
    open: 'Try it live',
    want: 'I want one like this',
    all: 'See all designs',
    message: (name) => `Hi Vanaila, I like the ${name} design. My business is:`
  },
  id: {
    heading: 'Website yang bikin pelanggan betah.',
    lead: 'Pilih satu desain. Kami isi dengan nama, tulisan, dan foto usaha Anda.',
    price: `Landing page mulai ${priceInMillions.id(price)}`,
    choose: 'Pilih desain',
    open: 'Coba langsung',
    want: 'Saya mau yang seperti ini',
    all: 'Lihat semua desain',
    message: (name) => `Halo Vanaila, saya suka desain ${name}. Usaha saya:`
  }
};

/** The same post always shows the same design; different posts show different ones. */
export function spotlightFor(id: string) {
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return spotlightDesigns[sum % spotlightDesigns.length];
}
