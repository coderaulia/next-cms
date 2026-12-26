import { priceInMillions, productPrices, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const prices = (write: (amount: number) => string) => ({
  psikotest: write(productPrices.psikotestMonthlyMillion),
  hris: write(productPrices.hrisLifetimeMillion),
  lms: write(productPrices.lmsLifetimeMillion),
  website: write(servicePricesMillion['service-website-development'])
});
const en = prices(priceInMillions.en);
const id = prices(priceInMillions.id);

// problems follow the order of the links in NotFoundPageView.
export const notFoundCopy = defineCopy({
  en: {
    seo: {
      title: 'Page not found | Vanaila',
      description: 'This page does not exist. Find the right Vanaila product or service, or ask us on WhatsApp.'
    },
    title: "This page isn't here.",
    lead: 'The link may be old or mistyped. Pick the problem you came to fix, or start again from the homepage.',
    home: 'Go to the homepage',
    problemsLabel: 'What do you want to fix?',
    problems: [
      { problem: 'Hiring takes too long', answer: 'See Psikotest', price: `From ${en.psikotest} a month` },
      { problem: 'I manage my team in spreadsheets', answer: 'See Vanaila HRIS', price: `From ${en.hris}, lifetime` },
      { problem: 'Leads get lost before we reply', answer: 'See Flowraze', price: 'Coming soon' },
      { problem: 'Training my people is messy', answer: 'See Vanaila LMS', price: `From ${en.lms}, lifetime` },
      { problem: 'No software fits how we work', answer: 'See custom builds', price: `From ${en.website}, fixed quote` }
    ],
    closing: {
      title: ["Still can't find it?", 'Ask us.'],
      message: "Hi Vanaila, I hit a page that doesn't exist. I was looking for:",
      cta: 'Ask on WhatsApp',
      note: 'A founder replies within 24 business hours.'
    }
  },
  id: {
    seo: {
      title: 'Halaman tidak ditemukan | Vanaila',
      description: 'Halaman ini tidak ada. Cari produk atau layanan Vanaila yang cocok, atau tanya kami lewat WhatsApp.'
    },
    title: 'Halaman ini tidak ada.',
    lead: 'Linknya mungkin sudah lama atau salah ketik. Pilih masalah yang ingin Anda selesaikan, atau mulai lagi dari beranda.',
    home: 'Ke beranda',
    problemsLabel: 'Apa yang ingin Anda selesaikan?',
    problems: [
      { problem: 'Rekrutmen makan waktu terlalu lama', answer: 'Lihat Psikotest', price: `Mulai ${id.psikotest} per bulan` },
      { problem: 'Tim saya masih dikelola di spreadsheet', answer: 'Lihat Vanaila HRIS', price: `Mulai ${id.hris}, sekali bayar` },
      { problem: 'Calon pembeli hilang sebelum dibalas', answer: 'Lihat Flowraze', price: 'Segera hadir' },
      { problem: 'Pelatihan tim saya berantakan', answer: 'Lihat Vanaila LMS', price: `Mulai ${id.lms}, sekali bayar` },
      { problem: 'Tidak ada software yang cocok', answer: 'Lihat layanan pembuatan', price: `Mulai ${id.website}, harga pasti` }
    ],
    closing: {
      title: ['Masih belum ketemu?', 'Tanya kami.'],
      message: 'Halo Vanaila, saya membuka halaman yang tidak ada. Saya mencari:',
      cta: 'Tanya lewat WhatsApp',
      note: 'Pendiri kami membalas dalam 24 jam kerja.'
    }
  }
});
