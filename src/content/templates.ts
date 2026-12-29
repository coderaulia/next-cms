import type { TemplateMetadata } from '@/components/templates/registry';
import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

type Group = TemplateMetadata['group'];
type Need = { label: string; price: string; words: string };

const prices = (write: (amount: number) => string) => ({
  app: write(servicePricesMillion['service-mobile-business-app']),
  landing: write(servicePricesMillion['service-website-development']),
  shop: write(servicePricesMillion['service-secure-online-shops'])
});
const en = prices(priceInMillions.en);
const id = prices(priceInMillions.id);

const sameNames: Record<Group, string> = {
  'Food and drink': 'Food and drink',
  'Shops and brands': 'Shops and brands',
  'Companies and law': 'Companies and law',
  'Jobs and hiring': 'Jobs and hiring',
  'Health and fitness': 'Health and fitness',
  'Travel and hotels': 'Travel and hotels',
  Automotive: 'Automotive',
  'Homes and property': 'Homes and property',
  'Schools and courses': 'Schools and courses',
  'AI and apps': 'AI and apps',
  'Mobile apps': 'Mobile apps'
};

/** The templates page and the bar above each live design. */
export const templatesCopy = defineCopy({
  en: {
    seo: (count: number) => ({
      title: `Website and app templates from ${en.landing} | Vanaila`,
      description: `Choose from ${count} website and mobile app templates for restaurants, shops, clinics and hotels. We add your name, words and pictures. From ${en.landing}.`
    }),
    title: ['Pick a design.', 'We make it yours.'],
    lead: (count: number) =>
      `Choose from ${count} designs for websites and mobile apps. We build yours with your name, your words and your pictures, and you own the code.`,
    price: `Landing pages from ${en.landing}, apps from ${en.app}`,
    see: 'See the designs',
    heroPictures: ['Website design for a check-up clinic', 'Website design for a building services company', 'Website design for a solar panel company'],
    filterHeading: 'What kind of business is it for?',
    filterLabel: 'Filter designs by business',
    groups: sameNames,
    all: 'All designs',
    showing: (shown: number, total: number) => `Showing ${shown} of ${total} designs`,
    chosen: 'Chosen',
    choose: 'Choose this one',
    live: 'See it live',
    more: (count: number) => `Show ${count} more designs`,
    none: {
      title: 'None of these fit?',
      text: 'Tell us what your business does. We can design your website or app from scratch and quote it before we start.',
      cta: 'Describe your business',
      message: 'Hi Vanaila, I looked at the templates but I need my own design. My business is:'
    },
    picked: (name: string) => `Your pick: ${name}.`,
    suggested: (name: string) => `Start with ${name}?`,
    picture: (name: string) => `${name} design`,
    another: 'Choose another design',
    needHeading: 'What do you need?',
    needs: [
      { label: 'One landing page', price: `from ${en.landing}`, words: 'one landing page' },
      { label: 'A site with more pages', price: 'fixed quote', words: 'a site with more pages' },
      { label: 'An online shop', price: `from ${en.shop}`, words: 'an online shop' }
    ] as Need[],
    appNeeds: [
      { label: 'An app for my customers', price: `from ${en.app}`, words: 'an app for my customers' },
      { label: 'An app for my team', price: `from ${en.app}`, words: 'an app for my team' },
      { label: 'App and website together', price: 'fixed quote', words: 'an app and a website' }
    ] as Need[],
    business: 'Your business name',
    businessExample: 'For example, Dapur Bu Rini',
    message: (design: string, words: string, business: string) =>
      `Hi Vanaila, I want the ${design} design for ${words}.${business ? ` My business is called ${business}.` : ''}`,
    send: 'Send this on WhatsApp',
    stepsHeading: 'From picture to your own.',
    steps: [
      { heading: 'Choose a design', text: 'Send us its name on WhatsApp. Torn between two? Send both.' },
      { heading: 'Agree on the price', text: 'Tell us which pages and features you need. You get a fixed quote before work starts.' },
      { heading: 'Send your content', text: 'Your logo, words and pictures replace the samples in the design.' },
      { heading: 'Own the result', text: 'Your website or app is yours to keep, with its code.' }
    ],
    questionsHeading: 'Before you choose.',
    questions: [
      {
        ask: `What do I get for ${en.landing}?`,
        answer:
          'One landing page based on the design you pick. More pages, a shop or special features are quoted first, so you know the full price before we start.'
      },
      {
        ask: 'Are the mobile apps ready to use?',
        answer: `They are working samples, so you can feel how yours could behave. We build your app for iPhone and Android with your own content and features, from ${en.app}.`
      },
      {
        ask: 'Can the colours and pictures change?',
        answer: 'Yes. The design is a starting point. We change the name, words, pictures and colours to match your business.'
      },
      {
        ask: 'Can my design become an online shop?',
        answer: `Yes. A shop for a small business starts at ${en.shop}. The price goes up with the features you add.`
      },
      {
        ask: 'Are the businesses in the designs real?',
        answer: 'No. The names, prices, reviews and numbers are samples. Yours shows only what is true for you.'
      }
    ],
    closing: {
      title: 'Found one you like?',
      message: 'Hi Vanaila, I found a design I like:',
      cta: 'Send us your pick',
      note: 'A founder replies within 24 business hours.'
    },
    preview: {
      seoTitle: (name: string, trade: string, app: boolean) => `${name}: ${trade} ${app ? 'app' : 'website'} template | Vanaila`,
      from: { app: `From ${en.app}`, website: `From ${en.landing}` },
      message: (name: string, app: boolean) => `Hi Vanaila, I want the ${name} design for my ${app ? 'mobile app' : 'website'}.`,
      cta: 'Get this design',
      notReady: "This preview isn't ready yet."
    }
  },
  id: {
    seo: (count) => ({
      title: `Template Website dan Aplikasi mulai ${id.landing} | Vanaila`,
      description: `Pilih dari ${count} template website dan aplikasi mobile untuk restoran, toko, klinik, dan hotel. Kami isi dengan nama, tulisan, dan foto usaha Anda. Mulai ${id.landing}.`
    }),
    title: ['Pilih desainnya.', 'Kami jadikan milik Anda.'],
    lead: (count) =>
      `Ada ${count} desain website dan aplikasi mobile. Kami buatkan versi Anda, lengkap dengan nama, tulisan, dan foto usaha Anda. Kodenya milik Anda.`,
    price: `Landing page mulai ${id.landing}, aplikasi mulai ${id.app}`,
    see: 'Lihat desainnya',
    heroPictures: ['Desain website untuk klinik medical check up', 'Desain website untuk jasa pengelola gedung', 'Desain website untuk perusahaan panel surya'],
    filterHeading: 'Untuk usaha apa?',
    filterLabel: 'Saring desain menurut jenis usaha',
    groups: {
      'Food and drink': 'Makanan dan minuman',
      'Shops and brands': 'Toko dan merek',
      'Companies and law': 'Perusahaan dan hukum',
      'Jobs and hiring': 'Lowongan dan rekrutmen',
      'Health and fitness': 'Kesehatan dan kebugaran',
      'Travel and hotels': 'Wisata dan hotel',
      Automotive: 'Otomotif',
      'Homes and property': 'Rumah dan properti',
      'Schools and courses': 'Sekolah dan kursus',
      'AI and apps': 'AI dan aplikasi',
      'Mobile apps': 'Aplikasi mobile'
    },
    all: 'Semua desain',
    showing: (shown, total) => `Menampilkan ${shown} dari ${total} desain`,
    chosen: 'Dipilih',
    choose: 'Pilih yang ini',
    live: 'Coba langsung',
    more: (count) => `Tampilkan ${count} desain lagi`,
    none: {
      title: 'Belum ada yang cocok?',
      text: 'Ceritakan usaha Anda. Kami bisa merancang website atau aplikasi dari nol, dan harganya Anda terima sebelum kami mulai.',
      cta: 'Ceritakan usaha Anda',
      message: 'Halo Vanaila, saya sudah melihat templatenya, tapi saya perlu desain sendiri. Usaha saya:'
    },
    picked: (name) => `Pilihan Anda: ${name}.`,
    suggested: (name) => `Mulai dari ${name}?`,
    picture: (name) => `Desain ${name}`,
    another: 'Pilih desain lain',
    needHeading: 'Apa yang Anda butuhkan?',
    needs: [
      { label: 'Satu landing page', price: `mulai ${id.landing}`, words: 'satu landing page' },
      { label: 'Website beberapa halaman', price: 'harga pasti', words: 'website dengan beberapa halaman' },
      { label: 'Toko online', price: `mulai ${id.shop}`, words: 'toko online' }
    ],
    appNeeds: [
      { label: 'Aplikasi untuk pelanggan', price: `mulai ${id.app}`, words: 'aplikasi pelanggan saya' },
      { label: 'Aplikasi untuk tim', price: `mulai ${id.app}`, words: 'aplikasi tim saya' },
      { label: 'Aplikasi sekaligus website', price: 'harga pasti', words: 'aplikasi sekaligus website' }
    ],
    business: 'Nama usaha Anda',
    businessExample: 'Misalnya, Dapur Bu Rini',
    message: (design, words, business) =>
      `Halo Vanaila, saya mau desain ${design} untuk ${words}.${business ? ` Nama usaha saya ${business}.` : ''}`,
    send: 'Kirim lewat WhatsApp',
    stepsHeading: 'Dari gambar jadi milik Anda.',
    steps: [
      { heading: 'Pilih desain', text: 'Kirim namanya lewat WhatsApp. Bingung antara dua? Kirim keduanya.' },
      { heading: 'Sepakati harganya', text: 'Sebutkan halaman dan fitur yang Anda perlukan. Harga pastinya Anda terima sebelum pekerjaan dimulai.' },
      { heading: 'Kirim isinya', text: 'Logo, tulisan, dan foto Anda menggantikan contoh di desainnya.' },
      { heading: 'Jadi milik Anda', text: 'Website atau aplikasinya sepenuhnya milik Anda, termasuk kodenya.' }
    ],
    questionsHeading: 'Sebelum Anda memilih.',
    questions: [
      {
        ask: `Apa yang saya dapat dengan ${id.landing}?`,
        answer:
          'Satu landing page berdasarkan desain pilihan Anda. Halaman tambahan, toko online, atau fitur khusus kami hitung dulu, jadi Anda tahu harga penuhnya sebelum kami mulai.'
      },
      {
        ask: 'Apakah aplikasi mobilenya siap pakai?',
        answer: `Itu contoh yang bisa dicoba, supaya Anda bisa merasakan cara kerjanya. Aplikasi Anda kami buat untuk iPhone dan Android dengan isi dan fitur Anda sendiri, mulai ${id.app}.`
      },
      {
        ask: 'Apakah warna dan gambarnya bisa diganti?',
        answer: 'Bisa. Desainnya hanya titik awal. Nama, tulisan, gambar, dan warnanya kami sesuaikan dengan usaha Anda.'
      },
      {
        ask: 'Bisakah desain saya dijadikan toko online?',
        answer: `Bisa. Toko online untuk usaha kecil mulai ${id.shop}. Harganya bertambah sesuai fitur yang Anda tambahkan.`
      },
      {
        ask: 'Apakah usaha di desainnya sungguhan?',
        answer: 'Bukan. Nama, harga, ulasan, dan angkanya hanya contoh. Di website Anda, yang tampil hanya yang benar tentang usaha Anda.'
      }
    ],
    closing: {
      title: 'Sudah ketemu yang cocok?',
      message: 'Halo Vanaila, saya menemukan desain yang saya suka:',
      cta: 'Kirim pilihan Anda',
      note: 'Pendiri kami membalas dalam 24 jam kerja.'
    },
    preview: {
      seoTitle: (name, trade, app) => `${name}: Template ${app ? '' : 'Website '}${trade} | Vanaila`,
      from: { app: `Mulai ${id.app}`, website: `Mulai ${id.landing}` },
      message: (name, app) => `Halo Vanaila, saya mau desain ${name} untuk ${app ? 'aplikasi mobile' : 'website'} saya.`,
      cta: 'Saya mau desain ini',
      notReady: 'Pratinjau ini belum siap.'
    }
  }
});

/** Indonesian words of each design, by slug. The English ones are in the template registry. */
const templatesId: Record<string, { trade: string; description: string }> = {
  selasar: { trade: 'Jasa pengelola gedung', description: 'Geser jam untuk melihat siapa bekerja di lantai mana, lalu hitung biaya sebulan. Dalam bahasa Indonesia dan Inggris.' },
  arungi: { trade: 'Jasa pengiriman kargo', description: 'Pilih dua pelabuhan, lihat rute, lama, dan harga lewat laut dan udara. Dalam bahasa Inggris.' },
  'ruang-periksa': { trade: 'Klinik medical check up', description: 'Cari tes atau keluhan, dapatkan paket sesuai umur, dan pahami arti setiap hasil.' },
  'atap-surya': { trade: 'Panel surya untuk pabrik', description: 'Atur tagihan listrik, lihat penghematan, jumlah panel, dan kapan balik modal.' },
  'cuci-kilat': { trade: 'Aplikasi laundry', description: 'Putar tombol mesin cucinya, lalu ikuti pesanan dari dicuci sampai dibungkus.' },
  'rute-sales': { trade: 'Aplikasi sales lapangan', description: 'Kunjungi toko di sepanjang jalan, dan pesanan tetap tersimpan tanpa sinyal.' },
  giliran: { trade: 'Aplikasi antrean klinik', description: 'Tarik nomor antrean dari kertas dan lihat kapan waktunya berangkat dari rumah.' },
  'tegak-karya': { trade: 'Kontraktor rumah', description: 'Atur luas dan kualitas rumah, lalu lihat biaya setiap bagiannya.' },
  'lintas-rent': { trade: 'Rental mobil', description: 'Pilih tanggal dan lihat harga penuh semua mobil sekaligus.' },
  'masuk-senin': { trade: 'Platform lowongan kerja', description: 'Bandingkan gaji pada satu skala, lamar dengan data yang terisi otomatis, dan pantau pelamar di satu papan.' },
  adiwara: { trade: 'Jasa headhunter', description: 'Pencari eksekutif, dalam bahasa Inggris. Pilih kursi yang perlu diisi, lalu pasang posisinya, bisa tanpa nama perusahaan.' },
  jadi: { trade: 'Asisten AI', description: 'Ketik apa saja, dan ribuan balok 3D beterbangan lalu menyusunnya.' },
  kenapa: { trade: 'Aplikasi tanya AI', description: 'Zoom tanpa akhir: seorang anak, matanya, bulan, Bumi, lalu kembali lagi.' },
  'satu-seragam': { trade: 'Konveksi seragam', description: 'Coba logo di bajunya dan lihat harga per potong.' },
  semalam: { trade: 'Tempat kemah', description: 'Satu malam di perkemahan dari senja sampai fajar, dan pesan menurut fase bulan.' },
  'pagi-panen': { trade: 'Aplikasi pesan sayur', description: 'Cabut sayur dari tanah, dan pesanannya sampai di pintu besok pagi.' },
  'buku-penghubung': { trade: 'Aplikasi TK', description: 'Buka halaman buku pop-up kertas untuk melihat hari si kecil.' },
  'potong-rapi': { trade: 'Aplikasi barbershop', description: 'Geser alat cukur untuk mencoba potongannya, lalu pesan kursi dan jamnya.' },
  putar: { trade: 'Studio gerabah', description: 'Bentuk pot di atas meja putar, lalu dapatkan kelas yang cocok.' },
  'rak-miring': { trade: 'Toko buku', description: 'Rak miring yang setiap bukunya terbuka ke satu cerita tentang tokonya.' },
  'rawat-bulu': { trade: 'Klinik hewan', description: 'Harga menurut umur hewan, kalender perawatan, dan jam buka.' },
  'beres-rumah': { trade: 'Servis rumah', description: 'Ketuk pekerjaannya untuk menyusun daftar harga, lalu pilih waktu kunjungan.' },
  'paham-dulu': { trade: 'Bimbel', description: 'Contoh pelajaran, biaya kelas, dan jadwal yang bisa langsung dipesan.' },
  'lumen-studio': { trade: 'Desain interior', description: 'Galeri proyek, paket jasa, dan formulir untuk brief desain.' },
  'distro-kota': { trade: 'Pakaian', description: 'Produk per kategori dan formulir pesanan yang menanyakan ukuran.' },
  'dapur-bunda': { trade: 'Katering', description: 'Harga paket, menu dalam tab, dan formulir untuk pesanan acara.' },
  'rasa-nusantara': { trade: 'Restoran', description: 'Menu bertahap per hidangan, ruang makan privat, dan pemesanan meja.' },
  'firma-hukum': { trade: 'Kantor hukum', description: 'Sebutkan urusannya dalam satu kalimat, lalu lihat langkah pertama, dokumen yang dibawa, dan jadwalnya.' },
  'hotel-arunika': { trade: 'Resor', description: 'Kamar dan vila, pilihan tanggal di bagian atas, dan formulir reservasi.' },
  'semesta-yoga': { trade: 'Studio yoga', description: 'Jadwal kelas, paket kelas, dan formulir untuk kelas pertama.' },
  'bumi-skincare': { trade: 'Skincare', description: 'Produk dalam tab, rutinitas tiga langkah, dan formulir konsultasi.' },
  'bengkel-maju': { trade: 'Bengkel mobil', description: 'Harga servis dalam tab dan formulir booking di bagian paling atas.' },
  'iron-fit': { trade: 'Gym', description: 'Daftar kelas, harga member bulanan atau tahunan, dan formulir coba gratis.' },
  'senyum-klinik': { trade: 'Klinik gigi', description: 'Perawatan, harga paket, profil dokter, dan booking di bagian atas.' },
  'roti-pagi': { trade: 'Toko roti', description: 'Produk dalam tab, hampers untuk acara, dan formulir pre-order.' },
  'kopi-senja': { trade: 'Kedai kopi', description: 'Menu dalam tab, cerita di balik biji kopinya, dan formulir pesanan.' },
  'maritim-corp': { trade: 'Konsultan', description: 'Peta laut tempat kapal mencari rute aman ke setiap layanan.' },
  vela: { trade: 'Software', description: 'Produknya tampil di depan, disusul fitur dan tabel harga paket.' },
  'kantor-hukum': { trade: 'Kantor hukum', description: 'Domino yang berjatuhan menunjukkan masalah hukum merembet dan biaya menghentikannya.' },
  dcosta: { trade: 'Merek perawatan tubuh', description: 'Jajaran produk di rak, pesanan karton untuk toko beserta untungnya, dan peta pengiriman.' },
  'aura-property': { trade: 'Properti', description: 'Satu foto besar di depan, lalu setiap rumah dengan gambar dan harganya.' },
  javanesa: { trade: 'Skincare', description: 'Belanja per kategori, produk dengan harga, dan cerita mereknya.' },
  'bdo-clth': { trade: 'Pakaian', description: 'Koleksi baru di depan, deretan produk yang sedang ramai, dan ulasan pembeli.' },
  'po-bus-bahari-alam': { trade: 'Bus antarkota', description: 'Papan keberangkatan, denah kursi, dan tiket yang terisi sendiri.' },
  'nusa-jaya-heritage': { trade: 'Restoran', description: 'Cerita dapurnya, menu bergambar, dan ruang makan privat.' },
  'nusa-jaya-modern': { trade: 'Restoran', description: 'Tampilan gelap dengan foto makanan besar, menu andalan, dan brunch.' },
  'budi-mobil': { trade: 'Bengkel mobil', description: 'Atur kilometernya, lihat bagian mobil yang aus dan berapa biayanya.' },
  'toko-meubel-rahayu': { trade: 'Mebel', description: 'Mebel pilihan dengan harga, cerita bengkel kerjanya, dan showroom.' },
  'sinar-agen-travel': { trade: 'Agen perjalanan', description: 'Pencarian perjalanan di depan, paket tur dengan foto, dan buletin.' },
  'catering-mama-fadil': { trade: 'Katering', description: 'Jenis acara, cerita keluarganya, dan menu terlaris dengan harga.' }
};

export const hasIndonesianTemplate = (slug: string) => Object.hasOwn(templatesId, slug);

/** The design with its words in the visitor's language. Its name and group stay as they are. */
export function localizeTemplate<T extends TemplateMetadata>(template: T, locale: string): T {
  return locale === 'id' ? { ...template, ...templatesId[template.slug] } : template;
}
