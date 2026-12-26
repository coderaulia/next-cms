import { aiFeatureMillion, priceInMillions, productPrices, servicePricesMillion } from '@/config/offers';
import type { ServiceHelper } from '@/config/service-pages';
import type { ServiceDetailPageId } from '@/config/site-profile';

// The Indonesian service pages. The English ones come from the CMS (sections) and src/config/service-pages.ts (the rest).
// Which sections and plans exist, and what the plans cost, always comes from the CMS: only the words live here.

type SectionText = { heading: string; body?: string; ctaLabel?: string };

export type ServicePageText = {
  title: string;
  seo: { title: string; description: string };
  noun: string;
  message: string;
  heroAlt?: string;
  plansHeading: string;
  plansIntro: string;
  /** Keyed by plan id, like `answers` in service-pages.ts. */
  answers: Record<string, string>;
  helper?: ServiceHelper;
  relatedHeading: string;
  /** Keyed by the link of the card in service-pages.ts. */
  related: Record<string, { title: string; text: string; note: string; alt: string }>;
  relatedAll?: string;
  faqHeading: string;
  faq: Array<{ question: string; answer: string }>;
  /** Keyed by CMS section id. */
  sections: Record<string, SectionText>;
};

const from = (amount: number) => `Mulai ${priceInMillions.id(amount)}`;
const reply = 'Pendiri kami membalas dalam 24 jam kerja.';
const yours = { heading: 'Menjadi milik Anda', body: 'Kodenya milik Anda. Boleh dibawa ke developer lain kapan saja.' };
const startingPrice = {
  question: 'Apakah harga awal itu harga akhirnya?',
  answer:
    'Itu harga awal paketnya. Kami pelajari dulu kebutuhan Anda, lalu mengirim satu harga pasti sebelum pekerjaan dimulai. Setelah itu, Anda yang memutuskan.'
};
const noDomain = {
  question: 'Saya belum punya domain. Tetap bisa dibuatkan?',
  answer:
    'Bisa. Website Anda bisa tayang dulu di vanaila.com/w/nama-bisnis. Hosting-nya gratis di tahun pertama, sudah termasuk biaya proyek. Saat domain Anda siap, kami pindahkan, dan alamat lamanya mengarah ke yang baru.'
};

const extras = {
  question: 'Bagaimana kalau kebutuhan saya tidak ada di daftar?',
  answer: 'Sampaikan di pesan pertama. Fitur tambahan kami hitung terpisah, jadi Anda bebas memakainya atau tidak.'
};
const templateCard = (title: string, text: string) => ({ title, text, note: 'Lihat desain ini', alt: `Desain toko ${title}` });

export const servicePagesId: Record<ServiceDetailPageId, ServicePageText> = {
  'service-website-development': {
    title: 'Website bisnis',
    seo: {
      title: 'Jasa Pembuatan Website Bisnis di Bogor | Vanaila',
      description: `Desain dan pembuatan website bisnis mulai ${priceInMillions.id(servicePricesMillion['service-website-development'])}. Dari Bogor untuk seluruh Indonesia. Cepat dibuka, siap untuk Google, harga pasti sebelum mulai.`
    },
    noun: 'website',
    message: 'Halo Vanaila, saya mau penawaran untuk website bisnis.',
    heroAlt: 'Desain website kantor hukum dengan domino yang berjatuhan',
    plansHeading: 'Apa tugas pertama website Anda?',
    plansIntro: 'Pilih satu. Paket yang cocok akan menyala.',
    answers: {
      'plan-landing': 'Menjual satu penawaran',
      'plan-1': 'Memperkenalkan perusahaan',
      'plan-2': 'Ditemukan di Google',
      'plan-3': 'Sesuatu yang lebih besar'
    },
    relatedHeading: 'Lihat yang sudah kami buat.',
    related: {
      '/portfolio/rumah-psikologi': {
        title: 'Rumah Psikologi',
        text: 'Website yang tenang untuk praktik psikologi, yang memandu pengunjung memulai konsultasi.',
        note: 'Lihat hasil kerja',
        alt: 'Website Rumah Psikologi'
      },
      '/portfolio/greenretech': {
        title: 'Greenretech',
        text: 'Toko online pelet kayu, dibuat untuk menerima permintaan ekspor.',
        note: 'Lihat hasil kerja',
        alt: 'Website Greenretech'
      }
    },
    faqHeading: 'Sebelum Anda minta penawaran.',
    faq: [
      startingPrice,
      {
        question: 'Bisakah mulai dari satu halaman dulu?',
        answer: 'Bisa. Mulai dari landing page. Saat Anda butuh lebih banyak halaman, kami hitung langkah berikutnya.'
      },
      { question: 'Setelah selesai, siapa pemiliknya?', answer: 'Anda, termasuk kodenya.' },
      noDomain
    ],
    sections: {
      hero: {
        heading: 'Pelanggan mencari Anda dulu.|Beri mereka alasan untuk menghubungi.',
        body: 'Kami merancang dan membangun website bisnis Anda, supaya orang paham apa yang Anda tawarkan dan cara menghubungi Anda.'
      },
      'plan-landing': {
        heading: 'Landing page',
        ctaLabel: 'Untuk satu penawaran, satu kampanye, atau langkah pertama online.',
        body: 'Satu halaman dengan satu tujuan yang jelas\nDirancang untuk HP lebih dulu\nCara menghubungi Anda yang jelas'
      },
      'plan-1': {
        heading: 'Website perusahaan',
        ctaLabel: 'Untuk bisnis yang butuh rumah yang layak di internet.',
        body: '5 halaman\nDirancang untuk HP lebih dulu\nCepat dibuka\nIsinya bisa Anda ubah sendiri'
      },
      'plan-2': {
        heading: 'Website berkembang',
        ctaLabel: 'Untuk perusahaan yang ingin mendapat calon pelanggan dari Google.',
        body: 'Sampai 12 halaman\nDesain berdasarkan riset pengguna\nPengaturan teknis untuk pencarian Google\nHalaman yang dirancang agar orang menghubungi Anda\nTerhubung ke sistem lain'
      },
      'plan-3': {
        heading: 'Website besar',
        ctaLabel: 'Untuk banyak halaman, banyak editor, atau fungsi khusus.',
        body: 'Halaman sebanyak yang Anda butuhkan\nFitur khusus di balik layar\nKeamanan tambahan\nDukungan server khusus'
      },
      'why-intro': { heading: 'Website seharusnya menjawab sebelum Anda.' },
      'why-1': { heading: 'Langsung dipahami', body: 'Halaman yang jelas menyampaikan apa yang Anda jual, untuk siapa, dan apa langkah berikutnya.' },
      'why-2': { heading: 'Nyaman di genggaman', body: 'Kami merancang untuk layar HP dulu, baru untuk desktop.' },
      'why-3': {
        heading: 'Bisa Anda ubah sendiri',
        body: 'Dengan paket Website perusahaan dan editor isinya, Anda memperbarui halaman tanpa memanggil developer.'
      },
      'why-4': yours,
      'lifecycle-intro': { heading: 'Dari obrolan pertama sampai website tayang.' },
      'lifecycle-1': { heading: 'Bicara', body: 'Anda bercerita tentang bisnis, pelanggan, dan tujuan Anda.' },
      'lifecycle-2': { heading: 'Rencanakan', body: 'Kita sepakati halamannya dan isi masing-masing.' },
      'lifecycle-3': { heading: 'Bangun', body: 'Kami merancang dan membangun website dengan konten Anda.' },
      'lifecycle-4': { heading: 'Periksa', body: 'Kami menguji websitenya dan kemudahan pemakaiannya.' },
      'lifecycle-5': { heading: 'Tayang', body: 'Kami menayangkannya dan menyiapkan hosting.' },
      cta: { heading: 'Siap mudah ditemukan?', body: reply, ctaLabel: 'Minta penawaran website' }
    }
  },
  'service-secure-online-shops': {
    title: 'Toko online',
    seo: {
      title: 'Jasa Pembuatan Toko Online dengan WooCommerce | Vanaila',
      description: `Pembuatan toko online untuk UMKM dan penjual yang sedang tumbuh, mulai ${priceInMillions.id(servicePricesMillion['service-secure-online-shops'])}. Pembayaran, stok yang sinkron, dan toko yang aman.`
    },
    noun: 'toko online',
    message: 'Halo Vanaila, saya mau penawaran untuk toko online.',
    heroAlt: 'Desain toko seragam, logo dicoba langsung di baju',
    plansHeading: 'Sudah sampai mana toko Anda?',
    plansIntro: 'Harganya mengikuti fitur yang Anda butuhkan. Anda tahu jumlah lengkapnya sebelum kami mulai.',
    answers: {
      'plan-small-shop': 'Kami baru mulai',
      'plan-1': 'Produk kami sampai 50',
      'plan-2': 'Pembayaran dan stok menyita waktu',
      'plan-3': 'Kami juga menjual ke bisnis lain'
    },
    helper: {
      heading: 'Toko Anda bisa ikut membalas.',
      lead: 'Tambahkan chatbot untuk pembeli, atau bantuan AI untuk halaman produk. Tokonya tetap jalan tanpa keduanya.',
      price: `Mulai ${priceInMillions.id(aiFeatureMillion)} per fitur AI, di semua paket`,
      link: 'Mau AI untuk pekerjaan tim? Lihat AI untuk bisnis',
      chat: {
        title: 'Yang bisa dilihat pembeli',
        lines: [
          { from: 'buyer', text: 'Kak, kemeja biru ukuran L masih ada?' },
          { from: 'shop', text: 'Masih, Kak. Ukuran L tersisa 4. Mau saya kirim link-nya?' },
          { from: 'buyer', text: 'Kalau kekecilan gimana?' },
          { from: 'shop', text: 'Bisa ditukar dalam 7 hari, asal labelnya masih terpasang.' },
          { from: 'buyer', text: 'Beli 10 ada diskon?' },
          { from: 'shop', text: 'Itu ditentukan tim kami, Kak. Chat ini saya teruskan sekarang, ya.' }
        ],
        note: 'Ini contoh. Punya Anda memakai produk, stok, dan aturan toko sendiri.',
        cta: 'Tanya soal chatbot',
        message: 'Halo Vanaila, saya mau chatbot untuk toko online saya. Pembeli sering bertanya: '
      },
      groups: [
        {
          title: 'Untuk pelanggan Anda',
          rows: [
            ['Balasan chat', 'Menjawab soal produk, pengiriman, dan penukaran, siang dan malam.'],
            ['Status pesanan', 'Mengecek nomor pesanan dan memberi tahu posisinya.'],
            ['Alih ke tim', 'Meneruskan diskon dan keluhan ke tim Anda, lengkap dengan ringkasan chat.']
          ]
        },
        {
          title: 'Untuk produk Anda',
          rows: [
            ['Deskripsi', 'Menulis draf pertama dari foto dan catatan Anda.'],
            ['Pencarian', 'Menemukan produk dari kata-kata pembeli sendiri.'],
            ['Ulasan', 'Merangkum yang disukai dan dikeluhkan pembeli.']
          ]
        }
      ]
    },
    relatedHeading: 'Temukan tampilan yang Anda suka.',
    related: {
      '/templates/rak-miring': templateCard('Rak Miring', 'Rak toko buku yang setiap bukunya bisa dibuka.'),
      '/templates/bdo-clth': templateCard('BDO.CLTH', 'Streetwear yang berani, dengan foto produk besar.'),
      '/templates/toko-meubel-rahayu': templateCard('Toko Meubel Rahayu', 'Ruangan yang tenang dan koleksi yang tertata untuk furnitur.')
    },
    relatedAll: 'Lihat semua desain',
    faqHeading: 'Yang sering ditanyakan pemilik toko.',
    faq: [
      {
        question: 'Apa yang membuat harganya naik?',
        answer:
          'Fiturnya. Pembayaran otomatis, sinkronisasi stok, program loyalitas, atau aplikasi sendiri menambah pekerjaan. Harga lengkapnya pasti sebelum kami mulai.'
      },
      {
        question: 'Produk saya baru sedikit. Apakah cukup?',
        answer: 'Cukup. Kami juga membuat toko kecil. Kirim daftar produk Anda, dan kami beri tahu apa yang dibutuhkan.'
      },
      {
        question: 'Bagaimana kalau chatbot salah jawab?',
        answer:
          'Itu bisa terjadi. Kami membuatnya hanya menjawab dari informasi yang Anda setujui dan memanggil tim Anda saat tidak yakin. Anda bisa membaca chat-nya dan mengambil alih.'
      },
      {
        question: 'Apakah chatbot ada biaya bulanan?',
        answer: 'Ada. Penyedia AI menagih sesuai pemakaian, langsung ke akun Anda. Batas bulanannya kami atur bersama di awal.'
      },
      noDomain,
      extras
    ],
    sections: {
      hero: {
        heading: 'Berhenti jualan satu chat demi satu chat.|Buka toko yang tidak pernah tutup.',
        body: 'Pelanggan melihat produk dan harga Anda sendiri, bahkan saat Anda sibuk mengemas pesanan.'
      },
      'plan-small-shop': {
        heading: 'Toko kecil',
        ctaLabel: 'Untuk UMKM dan yang baru pertama jualan online.',
        body: 'Produk Anda dengan foto dan harga\nDirancang untuk HP lebih dulu\nJumlah produk dan cara pemesanan disepakati di penawaran'
      },
      'plan-1': {
        heading: 'Toko pemula',
        ctaLabel: 'Untuk penjual dengan katalog yang sudah tetap.',
        body: 'Dibuat dengan WooCommerce\nSampai 50 produk\nTerhubung ke WhatsApp\nCepat dibuka'
      },
      'plan-2': {
        heading: 'Toko berkembang',
        ctaLabel: 'Untuk toko yang penjualannya terhambat pekerjaan manual.',
        body: 'Pembayaran otomatis\nStok selalu sinkron\nLapisan keamanan tambahan\nAnalitik penjualan terperinci\nTampilan toko yang dibuat khusus'
      },
      'plan-3': {
        heading: 'Ritel besar',
        ctaLabel: 'Untuk merek dengan reseller atau pelanggan setia.',
        body: 'Tampilan toko yang dirancang untuk Anda\nAplikasi mobile sendiri\nProgram loyalitas\nPortal untuk pembeli bisnis'
      },
      'why-intro': { heading: 'Lebih sedikit menagih. Lebih banyak mengemas.' },
      'why-1': {
        heading: 'Pembayaran yang dikenal pembeli',
        body: 'Kami menghubungkan Midtrans untuk pembeli di Indonesia dan Stripe untuk pembeli luar negeri.'
      },
      'why-2': { heading: 'Stok yang sesuai rak', body: 'Dengan sinkronisasi stok, toko dan inventaris Anda menampilkan angka yang sama.' },
      'why-3': {
        heading: 'Pengiriman yang cocok untuk Indonesia',
        body: 'Kami bisa menghubungkan jasa pengiriman lokal yang sudah biasa dipakai pelanggan Anda.'
      },
      'why-4': yours,
      'lifecycle-intro': { heading: 'Dari daftar produk sampai pesanan pertama.' },
      'lifecycle-1': { heading: 'Data', body: 'Kita bahas produk, stok, dan target penjualan Anda.' },
      'lifecycle-2': { heading: 'Pilih', body: 'Kami memilih sistem toko dan hosting yang sesuai ukuran bisnis Anda.' },
      'lifecycle-3': { heading: 'Rancang', body: 'Kami merancang halaman produk dan alur pembeliannya.' },
      'lifecycle-4': { heading: 'Hubungkan', body: 'Kami menghubungkan pembayaran dan pengiriman sesuai paket Anda.' },
      'lifecycle-5': { heading: 'Buka', body: 'Kami meluncurkan tokonya dan mendampingi setelah dibuka.' },
      cta: { heading: 'Kirimkan daftar produk Anda.', body: reply, ctaLabel: 'Minta penawaran toko' }
    }
  },
  'service-custom-business-tools': {
    title: 'Aplikasi internal',
    seo: {
      title: 'Jasa Pembuatan Aplikasi Internal dan Otomatisasi | Vanaila',
      description: `Dashboard internal, otomatisasi kerja, dan software khusus yang mengikuti cara kerja tim Anda. Mulai ${priceInMillions.id(servicePricesMillion['service-custom-business-tools'])}, harga pasti di awal.`
    },
    noun: 'aplikasi internal',
    message: 'Halo Vanaila, tim saya mengulang pekerjaan ini secara manual: ',
    heroAlt: 'Direktori karyawan di aplikasi HR buatan Vanaila',
    plansHeading: 'Apa yang menyita waktu tim Anda?',
    plansIntro: 'Pilih yang paling mirip. Kita mulai dari sana.',
    answers: {
      'plan-1': 'Satu pekerjaan yang diulang manual',
      'plan-2': 'Pekerjaan tersebar di banyak file',
      'plan-3': 'Software lama yang sulit ditinggalkan'
    },
    helper: {
      heading: 'Aplikasi Anda, dengan bantuan AI.',
      lead: 'Aplikasinya tetap jalan tanpa AI. Tambahkan pada fitur yang menghemat waktu tim Anda.',
      price: `Mulai ${priceInMillions.id(aiFeatureMillion)} per fitur AI, di semua paket`,
      link: 'Hanya butuh AI-nya? Lihat AI untuk bisnis',
      groups: [
        {
          rows: [
            ['Dashboard', 'Menjelaskan apa yang berubah minggu ini.'],
            ['Formulir', 'Mengisi kolom dari foto atau PDF.'],
            ['Pencarian', 'Menemukan data dari pertanyaan biasa.'],
            ['Persetujuan', 'Merangkum pengajuan dan menunjukkan yang belum lengkap.'],
            ['Laporan', 'Menulis draf pertama untuk Anda perbaiki.']
          ]
        }
      ]
    },
    relatedHeading: 'Mungkin sudah pernah kami buat.',
    related: {
      '/hris': {
        title: 'Vanaila HRIS',
        text: 'Target, penilaian, dan surat HR di satu data karyawan.',
        note: `${from(productPrices.hrisLifetimeMillion)}, sekali bayar`,
        alt: 'Tampilan Vanaila HRIS'
      },
      '/flowraze': {
        title: 'Flowraze',
        text: 'Semua calon pembeli di satu pipeline, jadi Anda tahu siapa yang harus dihubungi berikutnya.',
        note: 'Segera hadir',
        alt: 'Tampilan deal Flowraze'
      },
      '/lms': {
        title: 'Vanaila LMS',
        text: 'Kursus, kuis, dan sertifikat di satu tempat.',
        note: `${from(productPrices.lmsLifetimeMillion)}, sekali bayar`,
        alt: 'Vanaila LMS yang berjalan di Briliamind'
      }
    },
    faqHeading: 'Yang pertama kali ditanyakan tim.',
    faq: [
      {
        question: 'Apakah saya perlu menulis dokumen teknis?',
        answer: 'Tidak. Ceritakan langkah kerja tim Anda dengan bahasa sendiri. Kami yang mengubahnya menjadi rencana.'
      },
      startingPrice,
      {
        question: 'Bisakah tetap memakai software yang sekarang?',
        answer: 'Sering kali bisa. Beri tahu kami sistem yang Anda pakai, dan kami periksa apa saja yang bisa dihubungkan.'
      }
    ],
    sections: {
      hero: {
        heading: 'Spreadsheet Anda sudah kewalahan.|Saatnya punya aplikasi sendiri.',
        body: 'Kami mengubah pekerjaan yang diulang manual oleh tim Anda menjadi satu aplikasi, sesuai cara kerja yang sudah berjalan.'
      },
      'plan-1': {
        heading: 'Satu proses',
        ctaLabel: 'Lepaskan satu pekerjaan berulang dari meja tim Anda.',
        body: 'Alur kerja berjalan otomatis\nDashboard untuk tim Anda\nTerhubung ke satu sistem lain\nDukungan pemeliharaan standar'
      },
      'plan-2': {
        heading: 'Seluruh operasional',
        ctaLabel: 'Satukan pekerjaan harian, data, dan persetujuan di satu tempat.',
        body: 'Satu portal untuk operasional harian\nAkses sesuai peran\nDatabase yang dirancang untuk data Anda\nLaporan khusus untuk Anda'
      },
      'plan-3': {
        heading: 'Banyak sistem',
        ctaLabel: 'Ganti software lama dan satukan sisanya.',
        body: 'Sistem lama dibangun ulang\nAliran data yang aman antar sistem\nAI di bagian yang membutuhkan\nDukungan prioritas'
      },
      'why-intro': { heading: 'Mengikuti cara kerja Anda, bukan sebaliknya.' },
      'why-1': { heading: 'Cukup ketik sekali', body: 'Aplikasi Anda bisa berbagi data dengan Slack, Google Workspace, dan CRM Anda.' },
      'why-2': { heading: 'Semua melihat bagiannya', body: 'Peran menentukan siapa yang boleh melihat, mengubah, dan menyetujui.' },
      'why-3': { heading: 'Proses Anda tetap milik Anda', body: 'Kami mulai dari cara kerja tim Anda hari ini. Bukan template umum.' },
      'why-4': yours,
      'lifecycle-intro': { heading: 'Dari proses yang berantakan menjadi aplikasi yang jalan.' },
      'lifecycle-1': { heading: 'Amati', body: 'Kami melihat bagaimana pekerjaannya dilakukan sekarang dan di mana macetnya.' },
      'lifecycle-2': { heading: 'Petakan', body: 'Kami merancang datanya, supaya tidak ada yang hilang atau ganda.' },
      'lifecycle-3': { heading: 'Bangun', body: 'Kami membangun aplikasinya mengikuti aturan Anda.' },
      'lifecycle-4': { heading: 'Coba', body: 'Kami mengujinya dengan situasi yang benar-benar dihadapi tim Anda.' },
      'lifecycle-5': { heading: 'Pindah', body: 'Kami memindahkan data Anda dan melatih tim.' },
      cta: { heading: 'Ceritakan pekerjaan yang tidak disukai siapa pun.', body: reply, ctaLabel: 'Ceritakan proses Anda' }
    }
  },
  'service-ai-for-business': {
    title: 'AI untuk bisnis',
    seo: {
      title: 'Jasa AI untuk Bisnis: Otomatiskan Tugas Harian | Vanaila',
      description: `AI untuk tugas yang diulang tim Anda: balasan, laporan, dokumen, dan catatan. AI menyiapkan draf, Anda menyetujui. Mulai ${priceInMillions.id(servicePricesMillion['service-ai-for-business'])}.`
    },
    noun: 'AI untuk bisnis',
    message: 'Halo Vanaila, ini tugas yang mau saya serahkan ke AI: ',
    plansHeading: 'Mulai dari satu tugas.',
    plansIntro: 'Tambah berikutnya setelah yang pertama berjalan baik.',
    answers: {},
    relatedHeading: 'Mungkin Anda butuh aplikasinya dulu.',
    related: {
      '/custom-business-tools': {
        title: 'Aplikasi internal',
        text: 'Lebih cocok kalau pekerjaannya belum punya tempat. AI bisa menyusul.',
        note: from(servicePricesMillion['service-custom-business-tools']),
        alt: 'Catatan KPI di aplikasi HR'
      },
      '/vanailachat': {
        title: 'VanailaChat',
        text: 'Lebih cocok kalau Anda hanya mau chat AI privat di komputer Linux sendiri.',
        note: 'Gratis',
        alt: 'Ruang kerja VanailaChat'
      },
      '/hris': {
        title: 'Vanaila HRIS',
        text: 'Lebih cocok kalau data HR Anda masih tersebar di banyak spreadsheet.',
        note: `${from(productPrices.hrisLifetimeMillion)}, sekali bayar`,
        alt: 'Layar dokumen Vanaila HRIS'
      }
    },
    faqHeading: 'Pertanyaan wajar soal AI.',
    faq: [
      {
        question: 'Apakah AI bisa bekerja tanpa kami?',
        answer: 'AI menyiapkan draf, memilah, dan merangkum. AI bisa salah, jadi tim Anda memeriksa hasilnya sebelum dipakai.'
      },
      {
        question: 'Data kami dikirim ke mana?',
        answer: 'Ke penyedia AI yang Anda setujui. Kami bisa membatasinya ke penyedia yang tidak menyimpan data, atau menjalankan model di server Anda sendiri.'
      },
      {
        question: 'Berapa biaya bulanannya?',
        answer: 'Penyedia AI menagih sesuai pemakaian, langsung ke akun Anda. Batas bulanannya kami atur bersama sebelum mulai.'
      },
      {
        question: 'Apakah AI-nya paham bahasa Indonesia?',
        answer: 'Kami mengujinya dulu dengan contoh dari Anda, termasuk campuran bahasa Indonesia dan Inggris. Anda melihat kualitasnya sebelum tim mengandalkannya.'
      },
      startingPrice
    ],
    sections: {
      hero: {
        heading: 'Tugas mana yang mau dibantu AI dulu?',
        body: 'Kami membuat AI untuk pekerjaan yang diulang tim Anda setiap hari. AI menyiapkan, tim Anda menyetujui.'
      },
      'plan-1': {
        heading: 'Satu tugas',
        ctaLabel: 'Untuk satu pekerjaan yang terus diulang tim Anda.',
        body: 'Satu tugas AI dengan format Anda\nTim Anda menyetujui setiap hasil\nAkun AI dan batas bulanan milik Anda\nDiuji dengan contoh asli Anda'
      },
      'plan-2': {
        heading: 'Satu divisi',
        ctaLabel: 'Untuk tim yang punya lebih dari satu pekerjaan berulang.',
        body: 'Semua isi paket Satu tugas\nSampai 3 tugas AI\nAkses sesuai peran\nJawaban dari dokumen Anda, lengkap dengan sumbernya'
      },
      'plan-3': {
        heading: 'Seluruh bisnis',
        ctaLabel: 'Untuk AI yang bekerja lintas tim dan sistem.',
        body: 'Terhubung ke sistem yang Anda pakai\nBisa berjalan di server Anda sendiri\nTahap persetujuan untuk setiap tim\nDukungan prioritas'
      },
      'why-intro': { heading: 'AI menyiapkan. Anda memutuskan.' },
      'why-1': { heading: 'Mengikuti cara Anda', body: 'AI memakai format, istilah, dan aturan Anda, jadi drafnya sudah terasa seperti buatan tim sendiri.' },
      'why-2': { heading: 'Disetujui orang', body: 'Tidak ada hasil yang dianggap selesai sebelum tim Anda menyetujuinya.' },
      'why-3': { heading: 'Biaya tetap terkendali', body: 'Akun AI-nya milik Anda, dengan batas bulanan yang Anda tentukan. Anda membayar langsung ke penyedia AI.' },
      'why-4': { heading: 'Anda menentukan tujuan data', body: 'Pakai penyedia yang tidak menyimpan data Anda, atau jalankan AI di server sendiri.' },
      'lifecycle-intro': { heading: 'Dari satu tugas sampai dipakai setiap hari.' },
      'lifecycle-1': { heading: 'Pilih', body: 'Kami memilih tugas yang sering diulang dan mudah diperiksa.' },
      'lifecycle-2': { heading: 'Kumpulkan', body: 'Anda memberi contoh asli, yang bagus dan yang kurang.' },
      'lifecycle-3': { heading: 'Bangun', body: 'Kami membangun AI-nya mengikuti format dan aturan Anda.' },
      'lifecycle-4': { heading: 'Bandingkan', body: 'Tim Anda membandingkan drafnya dengan hasil kerja sendiri.' },
      'lifecycle-5': { heading: 'Mulai', body: 'Kami melatih tim dan memperbaiki yang masih kurang.' },
      cta: { heading: 'Pilih satu tugas.|Kita mulai dari sana.', body: reply, ctaLabel: 'Ceritakan tugasnya' }
    }
  },
  'service-marketing-videos': {
    title: 'Video marketing',
    seo: {
      title: 'Jasa Video Marketing untuk Media Sosial | Vanaila',
      description: `Video marketing pendek untuk media sosial brand Anda: peluncuran, promo, edukasi, dan cerita brand. Untuk Reels, TikTok, dan Shorts. Mulai ${priceInMillions.id(servicePricesMillion['service-marketing-videos'])}.`
    },
    noun: 'video marketing',
    message: 'Halo Vanaila, saya mau video marketing untuk brand saya. Isinya tentang: ',
    plansHeading: 'Satu video atau sebulan penuh?',
    plansIntro: 'Makin banyak videonya, makin murah harga per videonya.',
    answers: {},
    relatedHeading: 'Beri penonton tempat untuk lanjut.',
    related: {
      '/website-development': {
        title: 'Website bisnis',
        text: 'Ceritakan lebih lengkap di halaman Anda sendiri.',
        note: from(servicePricesMillion['service-website-development']),
        alt: 'Website Maza Adventure'
      },
      '/secure-online-shops': {
        title: 'Toko online',
        text: 'Penonton bisa langsung membeli setelah menonton.',
        note: from(servicePricesMillion['service-secure-online-shops']),
        alt: 'Toko online Greenretech'
      },
      '/atelier': {
        title: 'Vanaila Studio',
        text: 'Desain sendiri postingan di antara video Anda.',
        note: 'Gratis',
        alt: 'Layar awal Vanaila Studio'
      }
    },
    faqHeading: 'Sebelum mulai produksi.',
    faq: [
      {
        question: 'Video apa saja yang bisa dibuat?',
        answer: 'Peluncuran produk, promo, penjelasan produk, video edukasi, cerita brand, dan pengumuman perusahaan. Belum tahu mana yang cocok? Ceritakan tujuannya, nanti kami sarankan.'
      },
      {
        question: 'Bisakah setiap video punya gaya berbeda?',
        answer: 'Bisa, sampai tiga gaya, tergantung paketnya: satu gaya untuk satu video, dua untuk seri 4 video, dan tiga untuk 8 video sebulan.'
      },
      {
        question: 'Apakah saya perlu merekam video?',
        answer: 'Tidak. Semuanya kami animasikan, jadi tidak perlu kamera atau pemeran. Kalau ada foto produk, itu membantu.'
      },
      {
        question: 'Apakah ada suara narator?',
        answer: 'Harganya mencakup musik dan teks di layar, seperti contoh di halaman ini. Suara narator, revisi tambahan, dan video sampai 60 detik kami hitung terpisah.'
      },
      {
        question: 'Bisa bantu unggah videonya?',
        answer: 'Anda yang mengunggah. Kami mengirim setiap video dalam bentuk siap unggah, lengkap dengan caption-nya.'
      },
      {
        question: 'Siapa yang mengecek faktanya?',
        answer: 'Anda memastikan fakta tentang bisnis Anda. Angka lainnya kami cek ke penelitian, panduan resmi, atau berita, dan sumbernya kami tulis di video. Kalau tidak ada sumber yang baik, klaimnya tidak kami pakai.'
      },
      {
        question: 'Videonya milik siapa?',
        answer: 'Milik Anda. Bebas diunggah di mana saja, sesering apa pun.'
      }
    ],
    sections: {
      hero: {
        heading: 'Brand Anda,|layak ditonton.',
        body: 'Kami membuat video marketing pendek untuk media sosial perusahaan Anda: peluncuran, promo, edukasi pelanggan, dan cerita brand.',
        ctaLabel: 'Rencanakan video pertama'
      },
      'plan-1': {
        heading: 'Satu video',
        ctaLabel: 'Untuk satu peluncuran, promo, atau pesan.',
        body: 'Sampai 30 detik\n1 gaya\nNaskah dengan gaya bicara brand Anda\nAnimasi, musik, dan caption\n1 kali revisi'
      },
      'plan-2': {
        heading: 'Seri 4 video',
        ctaLabel: 'Untuk kampanye atau produk baru.',
        body: 'Empat video, sampai 2 gaya\nBebas campur peluncuran, promo, dan edukasi\nNaskah, animasi, musik, dan caption\n1 kali revisi per video\nRp175 ribu per video'
      },
      'plan-3': {
        heading: '8 video sebulan',
        ctaLabel: 'Untuk tayang dua kali seminggu.',
        body: 'Delapan video, sampai 3 gaya\nRencana topik bulanan\nNaskah, animasi, musik, dan caption\n1 kali revisi per video\nRp150 ribu per video'
      },
      'why-intro': { heading: 'Setiap video punya satu tugas.' },
      'why-1': { heading: 'Satu video, satu pesan', body: 'Peluncuran, penawaran, atau jawaban. Setiap video menyampaikan satu hal dengan jelas.' },
      'why-2': { heading: 'Faktanya bisa dicek', body: 'Kalau video memakai angka, kami cek dulu dan tampilkan sumbernya.' },
      'why-3': { heading: 'Terlihat seperti Anda', body: 'Warna, logo, dan cara bicara Anda sendiri. Bukan template yang dipakai bersama.' },
      'why-4': { heading: 'Pas untuk Reels, TikTok, dan Shorts', body: 'Vertikal, singkat, dan tetap jelas tanpa suara.' },
      'lifecycle-intro': { heading: 'Dari ide sampai siap tayang.' },
      'lifecycle-1': { heading: 'Brief', body: 'Ceritakan brand Anda dan tujuan videonya.' },
      'lifecycle-2': { heading: 'Riset', body: 'Kami mempelajari produk, audiens, dan fakta yang diperlukan.' },
      'lifecycle-3': { heading: 'Naskah', body: 'Anda menyetujui naskahnya sebelum kami animasikan.' },
      'lifecycle-4': { heading: 'Animasi', body: 'Kami mendesainnya dengan warna Anda dan menambahkan musik.' },
      'lifecycle-5': { heading: 'Tayang', body: 'Anda menerima video vertikal dan caption untuk Reels, TikTok, dan Shorts.' },
      cta: { heading: 'Apa yang perlu orang tahu tentang brand Anda?|Itu video pertama Anda.', body: reply, ctaLabel: 'Rencanakan video pertama' }
    }
  },
  'service-mobile-business-app': {
    title: 'Aplikasi mobile',
    seo: {
      title: 'Jasa Pembuatan Aplikasi Android dan iPhone | Vanaila',
      description: `Pembuatan aplikasi mobile bisnis dengan React Native: satu aplikasi untuk iPhone dan Android, terbit di kedua toko aplikasi. Mulai ${priceInMillions.id(servicePricesMillion['service-mobile-business-app'])}.`
    },
    noun: 'aplikasi mobile',
    message: 'Halo Vanaila, saya mau penawaran untuk aplikasi mobile.',
    plansHeading: 'Mulai kecil atau langsung lebih jauh.',
    plansIntro: 'Luncurkan fitur dasarnya dulu, atau tambahkan fitur yang dipakai orang setiap hari.',
    answers: {},
    relatedHeading: 'Aplikasi tidak selalu jawabannya.',
    related: {
      '/website-development': {
        title: 'Website bisnis',
        text: 'Lebih cocok kalau orang perlu menemukan Anda lewat pencarian.',
        note: from(servicePricesMillion['service-website-development']),
        alt: 'Website Maza Adventure'
      },
      '/secure-online-shops': {
        title: 'Toko online',
        text: 'Lebih cocok kalau pelanggan membeli sesekali.',
        note: from(servicePricesMillion['service-secure-online-shops']),
        alt: 'Toko online Greenretech'
      },
      '/custom-business-tools': {
        title: 'Aplikasi internal',
        text: 'Lebih cocok kalau tim Anda bekerja di depan komputer.',
        note: from(servicePricesMillion['service-custom-business-tools']),
        alt: 'Catatan KPI di aplikasi HR'
      }
    },
    faqHeading: 'Pertanyaan bagus sebelum membuat aplikasi.',
    faq: [
      {
        question: 'Apakah iPhone dan Android perlu aplikasi terpisah?',
        answer: 'Tidak. Kami memakai React Native, jadi satu aplikasi berjalan di keduanya.'
      },
      startingPrice,
      extras
    ],
    sections: {
      hero: {
        heading: 'Bisnis Anda, sekali ketuk.',
        body: 'Kami membuat satu aplikasi yang berjalan di iPhone dan Android, lalu membantu Anda menerbitkannya di toko aplikasi.'
      },
      'plan-1': {
        heading: 'Aplikasi pertama',
        ctaLabel: 'Taruh ide utama Anda di tangan orang.',
        body: 'Satu aplikasi untuk iPhone dan Android\nFitur inti Anda\nDibuat dengan React Native\nTerbit di kedua toko aplikasi'
      },
      'plan-2': {
        heading: 'Aplikasi harian',
        ctaLabel: 'Untuk pelanggan atau staf yang sering membukanya.',
        body: 'Desain khusus untuk merek Anda\nNotifikasi\nBisa offline, lalu sinkron\nLogin sidik jari atau wajah\nBantuan persetujuan toko aplikasi'
      },
      'plan-3': {
        heading: 'Aplikasi terhubung',
        ctaLabel: 'Untuk aplikasi yang terhubung ke pembayaran dan sistem perusahaan.',
        body: 'Terhubung ke sistem yang rumit\nPembayaran di dalam aplikasi\nAnalitik khusus\nHosting di beberapa wilayah'
      },
      'why-intro': { heading: 'Satu aplikasi. Untuk semua jenis HP.' },
      'why-1': { heading: 'Dibuat sekali, bukan dua kali', body: 'iPhone dan Android memakai kode yang sama, jadi Anda membayar satu kali pembuatan.' },
      'why-2': { heading: 'Terasa pas di HP', body: 'Menu dan gesturnya bekerja seperti yang biasa dipakai orang.' },
      'why-3': { heading: 'Selaras dengan website Anda', body: 'Data di aplikasi dan web bisa sinkron secara langsung.' },
      'why-4': { heading: 'Toko aplikasi kami yang urus', body: 'Kami mengurus pengajuan aplikasi ke App Store dan Google Play.' },
      'lifecycle-intro': { heading: 'Dari sketsa sampai toko aplikasi.' },
      'lifecycle-1': { heading: 'Sketsa', body: 'Kami menggambar setiap layar dan alur pemakaiannya.' },
      'lifecycle-2': { heading: 'Bangun', body: 'Kami membuat aplikasi untuk iPhone dan Android sekaligus.' },
      'lifecycle-3': { heading: 'Hubungkan', body: 'Kami menghubungkannya ke data dan sistem Anda.' },
      'lifecycle-4': { heading: 'Uji', body: 'Orang mencobanya, memberi tahu apa yang terasa salah, dan kami memperbaikinya.' },
      'lifecycle-5': { heading: 'Luncurkan', body: 'Kami mengajukannya ke toko aplikasi.' },
      cta: { heading: 'Punya ide aplikasi? Uji ke kami dulu.', body: reply, ctaLabel: 'Minta penawaran aplikasi' }
    }
  },
  'service-official-business-email': {
    title: 'Email bisnis',
    seo: {
      title: 'Jasa Setup Email Bisnis dengan Google Workspace | Vanaila',
      description: `Email dengan domain Anda sendiri, disiapkan dengan Google Workspace, SPF, DKIM, dan DMARC. Kami bantu memindahkan email lama. Mulai ${priceInMillions.id(servicePricesMillion['service-official-business-email'])}.`
    },
    noun: 'email bisnis',
    message: 'Halo Vanaila, saya mau email bisnis dengan domain sendiri.',
    plansHeading: 'Seberapa banyak yang perlu kami siapkan?',
    plansIntro: 'Satu pemilik atau satu perusahaan, langkah pertamanya sama: domain Anda sendiri.',
    answers: {},
    relatedHeading: 'Yang perlu dibenahi berikutnya.',
    related: {
      '/website-development': {
        title: 'Website yang serasi',
        text: 'Orang akan mengetik domain baru Anda di browser. Siapkan sesuatu untuk mereka lihat.',
        note: from(servicePricesMillion['service-website-development']),
        alt: 'Template website Maritim Corp'
      },
      '/atelier': {
        title: 'Penawaran yang lebih rapi',
        text: 'Buat proposal, invoice, dan kuitansi di Vanaila Studio.',
        note: 'Gratis',
        alt: 'Alat dokumen Vanaila Studio'
      },
      '/flowraze': {
        title: 'Daftar siapa yang perlu dibalas',
        text: 'Simpan semua calon pembeli di Flowraze, supaya tidak ada pesan yang terlupakan.',
        note: 'Segera hadir',
        alt: 'Daftar calon pembeli Flowraze'
      }
    },
    faqHeading: 'Wajar kalau khawatir. Mudah dijawab.',
    faq: [
      {
        question: 'Apakah email lama saya akan hilang?',
        answer: 'Memindahkan kotak masuk lama termasuk dalam pekerjaan kami. Beri tahu di mana email Anda sekarang, dan kita rencanakan pemindahannya bersama.'
      },
      {
        question: 'Apakah langganan Google Workspace sudah termasuk?',
        answer: 'Belum. Harga kami untuk setup, termasuk beberapa akun. Biaya langganan dari Google dibayar terpisah.'
      },
      { question: 'Bisakah tim saya memakainya di HP?', answer: 'Bisa. Kotak masuk yang sama berjalan di HP dan komputer.' },
      startingPrice
    ],
    sections: {
      hero: {
        heading: 'Masih kirim penawaran dari @gmail.com?',
        body: 'Pakai alamat dengan nama bisnis Anda. Kami menyiapkan Google Workspace dan memindahkan email lama Anda.'
      },
      'plan-1': {
        heading: 'Alamat sendiri',
        ctaLabel: 'Untuk pemilik usaha dan tim kecil yang ingin tampil meyakinkan.',
        body: 'Setup Google Workspace\nTermasuk beberapa akun\nPengaturan domain kami yang urus\nBantuan memindahkan email lama\nPerlindungan spam'
      },
      'plan-2': {
        heading: 'Satu perusahaan',
        ctaLabel: 'Untuk tim yang menulis ke pelanggan setiap hari.',
        body: 'Panduan untuk semua pengguna\nPengaturan keamanan lanjutan\nTanda tangan email yang seragam\nKalender bersama\nPemantauan pengiriman'
      },
      'plan-3': {
        heading: 'Keamanan tinggi',
        ctaLabel: 'Untuk perusahaan dengan aturan data yang ketat.',
        body: 'Pencegahan kebocoran data\nArsip email dan pencarian untuk keperluan hukum\nUji phishing untuk staf\nKeamanan kami yang kelola'
      },
      'why-intro': { heading: 'Perubahan kecil yang disadari pelanggan.' },
      'why-1': { heading: 'Mereka tahu itu Anda', body: 'Nama Anda setelah @ menunjukkan bahwa pesannya datang dari bisnis Anda.' },
      'why-2': {
        heading: 'Lebih kecil risiko masuk spam',
        body: 'Kami memasang SPF, DKIM, dan DMARC. Catatan ini membantu membuktikan bahwa pesannya benar dari Anda.'
      },
      'why-3': { heading: 'Kotak masuk yang sama di mana saja', body: 'Baca di HP, balas di laptop. Semuanya tetap sinkron.' },
      'why-4': { heading: 'Lebih dari sekadar email', body: 'Google Workspace juga memberi tim Anda kalender bersama dan penyimpanan cloud.' },
      'lifecycle-intro': { heading: 'Dari alamat lama ke alamat baru.' },
      'lifecycle-1': { heading: 'Periksa', body: 'Kami melihat domain Anda dan pengaturannya saat ini.' },
      'lifecycle-2': { heading: 'Buat', body: 'Kami menyiapkan Google Workspace dan akun untuk setiap orang.' },
      'lifecycle-3': { heading: 'Lindungi', body: 'Kami menambahkan catatan yang menjaga nama domain Anda.' },
      'lifecycle-4': { heading: 'Pindahkan', body: 'Kami memindahkan email Anda yang lama.' },
      'lifecycle-5': { heading: 'Uji', body: 'Kami memastikan pesan Anda sampai di tempat yang benar.' },
      cta: { heading: 'Pasang nama Anda setelah @.', body: reply, ctaLabel: 'Siapkan email saya' }
    }
  }
};
