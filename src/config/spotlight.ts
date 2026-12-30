import type { Locale } from '@/i18n/routing';

import { priceInMillions, servicePricesMillion } from './offers';

/** The designs shown on other pages to lead visitors to /templates; the first is our headline design. Slugs must exist in the template registry. */
export const spotlightDesigns = [
  {
    slug: 'arungi',
    name: 'Arungi',
    image: '/templates-static/previews/arungi.jpg',
    trade: { en: 'Freight company', id: 'Jasa pengiriman' },
    line: {
      en: 'Pick two ports and see the route on the map, with the days and price by sea and air.',
      id: 'Pilih dua pelabuhan, lihat rutenya di peta, lengkap dengan lama dan harga lewat laut dan udara.'
    }
  },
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

/** On the website development page two larger sites join the five. */
export const websiteDesigns = [
  ...spotlightDesigns,
  {
    slug: 'masuk-senin',
    name: 'Masuk Senin',
    image: '/templates-static/previews/masuk-senin.jpg',
    trade: { en: 'Job board', id: 'Portal lowongan' },
    line: {
      en: 'Compare every salary on one scale, post a job, and follow its applicants on a board.',
      id: 'Bandingkan semua gaji pada satu skala, pasang lowongan, lalu pantau pelamarnya di satu papan.'
    }
  },
  {
    slug: 'adiwara',
    name: 'Adiwara',
    image: '/templates-static/previews/adiwara.jpg',
    trade: { en: 'Headhunting firm', id: 'Jasa headhunter' },
    line: {
      en: 'Select the empty seat at the table and post the position, in confidence if needed.',
      id: 'Pilih kursi yang kosong di meja direksi, lalu pasang posisinya, bisa tanpa nama perusahaan.'
    }
  }
] as const;

export type SpotlightDesign = (typeof websiteDesigns)[number];
export type SpotlightSlug = SpotlightDesign['slug'];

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
