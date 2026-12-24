import { priceInMillions, productPrices } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const { psikotestMonthlyMillion, hrisLifetimeMillion, lmsLifetimeMillion } = productPrices;
const en = {
  psikotest: priceInMillions.en(psikotestMonthlyMillion),
  hris: priceInMillions.en(hrisLifetimeMillion),
  lms: priceInMillions.en(lmsLifetimeMillion)
};
const id = {
  psikotest: priceInMillions.id(psikotestMonthlyMillion),
  hris: priceInMillions.id(hrisLifetimeMillion),
  lms: priceInMillions.id(lmsLifetimeMillion)
};

// business, free and compare.rows follow the order of the products in ProductsPageView.
export const productsCopy = defineCopy({
  en: {
    seo: {
      title: 'Business Software and Free Tools | Vanaila Products',
      description:
        'Compare Psikotest, Vanaila HRIS, Flowraze CRM and Vanaila LMS with prices, plus free tools: Vanaila Studio, VanailaChat and MuzikPlayer.'
    },
    title: 'Software for the work you’re tired of.',
    lead: 'Four products to run your business: three with their price on this page, and Flowraze coming soon. Three more are free.',
    jobsLabel: 'What do you want to do?',
    justFree: 'I just want a free tool',
    businessHeading: 'Four that run your business.',
    screenshot: (name: string) => `${name} screenshot`,
    seeProduct: (name: string) => `See ${name} in detail`,
    business: [
      {
        job: 'Hire people',
        jobPrice: `from ${en.psikotest} a month`,
        problem: 'You have more candidates than time.',
        fix: 'Send one link with the tests you choose. Scores arrive ready to compare on one hiring board.',
        price: `From ${en.psikotest} a month`,
        cta: 'Try Psikotest',
        message: ''
      },
      {
        job: 'Review my team',
        jobPrice: `from ${en.hris}, lifetime`,
        problem: 'Your reviews and HR letters live in ten files.',
        fix: 'Keep targets, skill reviews, probation and contracts in one employee record.',
        price: `From ${en.hris}, lifetime, on premise`,
        cta: 'Book an HRIS demo',
        message: 'Hi Vanaila, I want an HRIS demo.'
      },
      {
        job: 'Follow up leads',
        jobPrice: 'coming soon',
        problem: 'Leads go cold in someone’s inbox.',
        fix: 'See every lead and deal in one pipeline, and open WhatsApp from the lead list.',
        price: 'Coming soon',
        cta: 'Tell me when it opens',
        message: 'Hi Vanaila, please tell me when Flowraze opens.'
      },
      {
        job: 'Train people',
        jobPrice: `from ${en.lms}, lifetime`,
        problem: 'You repeat the same training every month.',
        fix: 'Put it in a course with video lessons, a quiz and a certificate. See it live at briliamind.asia.',
        price: `From ${en.lms}, lifetime, on premise`,
        cta: 'See the LMS live',
        message: ''
      }
    ],
    freeHeading: 'Three you can have for free.',
    seeDetails: 'See details',
    seeDetailsOf: (name: string) => `See ${name} details`,
    free: [
      { text: 'CVs, PDFs, documents and social posts, all from one browser tab.', cta: 'Open Studio free' },
      {
        text: 'An AI workspace for your own computer. Run local models offline, or connect the cloud models you already use.',
        cta: 'Download VanailaChat'
      },
      { text: 'A Linux music player for the files you own, with bit-perfect sound and synced lyrics.', cta: 'Get MuzikPlayer' }
    ],
    compare: {
      heading: 'Compare all seven.',
      filterLabel: 'Filter the table',
      filters: { all: 'Show all', online: 'Opens online', own: 'Runs on our own machines', free: 'Free to start' },
      showing: (shown: number, total: number) => `Showing ${shown} of ${total} products`,
      product: 'Product',
      columns: ['For', 'What you pay', 'Where it runs', 'How you start'],
      rows: [
        ['Hiring', `Monthly, from ${en.psikotest}`, 'Online', 'Create an account'],
        ['Reviews and HR letters', `Lifetime, from ${en.hris}`, 'Your own server', 'Book a demo'],
        ['Leads and sales', 'Coming soon', 'Online', 'Ask us to tell you when it opens'],
        ['Training', `Lifetime, from ${en.lms}`, 'Your own server', 'Look around the live version'],
        ['Documents and posts', 'Free', 'Your browser', 'Open it'],
        ['Private AI chat', 'Free', 'Your own computer', 'Download it'],
        ['Music', 'Free', 'Your Linux computer', 'Download it']
      ]
    },
    closing: {
      title: 'Not sure which one? Ask us.',
      text: 'Tell us the job. If none of the seven fits, we can build it for you, with a fixed quote first.',
      cta: 'Chat on WhatsApp',
      message: 'Hi Vanaila, help me choose the right product. The job I want to fix is: ',
      note: 'A founder replies within 24 business hours.'
    }
  },
  id: {
    seo: {
      title: 'Software Bisnis dan Aplikasi Gratis | Produk Vanaila',
      description:
        'Bandingkan Psikotest, Vanaila HRIS, CRM Flowraze, dan Vanaila LMS beserta harganya, plus aplikasi gratis: Vanaila Studio, VanailaChat, dan MuzikPlayer.'
    },
    title: 'Software untuk pekerjaan yang bikin Anda lelah.',
    lead: 'Empat produk untuk menjalankan bisnis Anda: tiga sudah ada harganya di halaman ini, dan Flowraze segera hadir. Tiga lainnya gratis.',
    jobsLabel: 'Apa yang ingin Anda kerjakan?',
    justFree: 'Saya cari yang gratis saja',
    businessHeading: 'Empat untuk menjalankan bisnis Anda.',
    screenshot: (name) => `Tampilan ${name}`,
    seeProduct: (name) => `Lihat detail ${name}`,
    business: [
      {
        job: 'Merekrut karyawan',
        jobPrice: `mulai ${id.psikotest} per bulan`,
        problem: 'Kandidatnya banyak, waktunya sedikit.',
        fix: 'Kirim satu link berisi tes pilihan Anda. Skornya langsung siap dibandingkan di satu papan rekrutmen.',
        price: `Mulai ${id.psikotest} per bulan`,
        cta: 'Coba Psikotest',
        message: ''
      },
      {
        job: 'Menilai tim saya',
        jobPrice: `mulai ${id.hris}, sekali bayar`,
        problem: 'Penilaian dan surat HR Anda tersebar di sepuluh file.',
        fix: 'Simpan target, penilaian keahlian, masa percobaan, dan kontrak di satu data karyawan.',
        price: `Mulai ${id.hris}, sekali bayar, on premise`,
        cta: 'Jadwalkan demo HRIS',
        message: 'Halo Vanaila, saya mau demo HRIS.'
      },
      {
        job: 'Menindaklanjuti calon pembeli',
        jobPrice: 'segera hadir',
        problem: 'Calon pembeli terlupakan di inbox seseorang.',
        fix: 'Lihat semua calon pembeli dan deal di satu pipeline, dan buka WhatsApp langsung dari daftarnya.',
        price: 'Segera hadir',
        cta: 'Kabari saya saat dibuka',
        message: 'Halo Vanaila, tolong kabari saya saat Flowraze dibuka.'
      },
      {
        job: 'Melatih tim',
        jobPrice: `mulai ${id.lms}, sekali bayar`,
        problem: 'Anda mengulang pelatihan yang sama setiap bulan.',
        fix: 'Jadikan kursus dengan video, kuis, dan sertifikat. Lihat langsung di briliamind.asia.',
        price: `Mulai ${id.lms}, sekali bayar, on premise`,
        cta: 'Lihat LMS-nya',
        message: ''
      }
    ],
    freeHeading: 'Tiga yang bisa Anda pakai gratis.',
    seeDetails: 'Lihat detail',
    seeDetailsOf: (name) => `Lihat detail ${name}`,
    free: [
      { text: 'CV, PDF, dokumen, dan konten media sosial, semuanya dari satu tab browser.', cta: 'Buka Studio gratis' },
      {
        text: 'Ruang kerja AI di komputer Anda sendiri. Jalankan model lokal tanpa internet, atau sambungkan model cloud yang sudah Anda pakai.',
        cta: 'Unduh VanailaChat'
      },
      { text: 'Pemutar musik Linux untuk file milik Anda sendiri, dengan suara bit-perfect dan lirik yang ikut berjalan.', cta: 'Unduh MuzikPlayer' }
    ],
    compare: {
      heading: 'Bandingkan ketujuhnya.',
      filterLabel: 'Saring tabel',
      filters: { all: 'Tampilkan semua', online: 'Dibuka online', own: 'Berjalan di perangkat sendiri', free: 'Gratis' },
      showing: (shown, total) => `Menampilkan ${shown} dari ${total} produk`,
      product: 'Produk',
      columns: ['Untuk', 'Biayanya', 'Berjalan di', 'Cara mulai'],
      rows: [
        ['Rekrutmen', `Bulanan, mulai ${id.psikotest}`, 'Online', 'Buat akun'],
        ['Penilaian dan surat HR', `Sekali bayar, mulai ${id.hris}`, 'Server Anda sendiri', 'Jadwalkan demo'],
        ['Calon pembeli dan penjualan', 'Segera hadir', 'Online', 'Minta dikabari saat dibuka'],
        ['Pelatihan', `Sekali bayar, mulai ${id.lms}`, 'Server Anda sendiri', 'Lihat versi yang sudah berjalan'],
        ['Dokumen dan konten', 'Gratis', 'Browser Anda', 'Langsung buka'],
        ['Chat AI privat', 'Gratis', 'Komputer Anda sendiri', 'Unduh'],
        ['Musik', 'Gratis', 'Komputer Linux Anda', 'Unduh']
      ]
    },
    closing: {
      title: 'Bingung pilih yang mana? Tanya kami.',
      text: 'Ceritakan pekerjaannya. Kalau tidak ada yang cocok dari ketujuhnya, kami bisa membuatkannya, dengan harga pasti di awal.',
      cta: 'Chat WhatsApp',
      message: 'Halo Vanaila, bantu saya memilih produk yang tepat. Pekerjaan yang ingin saya benahi: ',
      note: 'Pendiri kami membalas dalam 24 jam kerja.'
    }
  }
});
