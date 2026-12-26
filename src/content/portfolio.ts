import { priceInMillions, productPrices, servicePricesMillion } from '@/config/offers';
import type { ServiceDetailPageId } from '@/features/cms/types';
import { defineCopy } from '@/i18n/pageCopy';

type ServiceWords = {
  cta: string;
  link: string;
  cost: string;
  question: string;
  /** Button text, then how it continues "I want …" in the message. */
  answers: Array<[string, string]>;
  closing: string;
};
type Answer = { label: string; note: string; message: string };
type ClientQuote = { text: string; name: string; role: string };

const en = (id: ServiceDetailPageId) => priceInMillions.en(servicePricesMillion[id], id);
const id = (service: ServiceDetailPageId) => priceInMillions.id(servicePricesMillion[service], service);
const fixedQuote = 'You get a fixed quote before we start, and the code is yours.';
const fixedQuoteId = 'Harga pastinya Anda terima sebelum kami mulai, dan kodenya milik Anda.';
const reply = 'A founder replies within 24 business hours.';
const replyId = 'Pendiri kami membalas dalam 24 jam kerja.';

/** The portfolio list and the page of one project. The projects are in the CMS; their Indonesian versions are in projectsId.ts. */
export const portfolioCopy = defineCopy({
  en: {
    seo: {
      title: 'Portfolio: Web Development and Online Shop Case Studies',
      description:
        'Portfolio case studies from Vanaila: websites, ecommerce shops and business tools we created, plus our own products and templates.'
    },
    name: 'Our work',
    quote: 'Ask for a quote',
    quoteMessage: 'Hi Vanaila, I saw your work and I want a quote.',
    reply,
    seeProject: 'See the project',
    picture: (title: string) => `${title} project`,
    list: {
      title: 'See our work before you hire us.',
      lead: 'Websites, online shops and business tools we created. Find one close to yours, then ask what it would cost.',
      pick: 'Choose a project',
      heading: 'Websites and apps we created.',
      foundHeading: 'What we found.',
      searchLabel: 'Search projects',
      searchExample: 'Try “education”',
      all: 'All our work',
      found: (count: number, topic: string, query: string) =>
        `${count} ${count === 1 ? 'project' : 'projects'}${topic ? ` in ${topic}` : ''}${query ? ` for “${query}”` : ''}`,
      nothing: 'Nothing like that here yet.',
      empty: 'Nothing here yet.',
      nothingText: "Tell us what you had in mind. We'll say if we can build it and what it starts at.",
      nothingCta: 'Ask us on WhatsApp',
      nothingMessage: (subject: string) => `Hi Vanaila, I was looking for a project like: ${subject}. Can you build it?`,
      showAll: 'Show everything',
      needHeading: 'What do you need built?',
      needs: [
        {
          label: 'Business website',
          note: `Business websites start at ${en('service-website-development')} for a landing page. ${fixedQuote}`,
          message: 'Hi Vanaila, I saw your work. I want a quote for a business website.'
        },
        {
          label: 'Online shop',
          note: `Online shops start at ${en('service-secure-online-shops')} for a small business. Extra features are quoted before we start.`,
          message: 'Hi Vanaila, I saw your work. I want a quote for an online shop.'
        },
        {
          label: 'Business tool',
          note: `Custom business tools start at ${en('service-custom-business-tools')}. ${fixedQuote}`,
          message: 'Hi Vanaila, I saw your work. I want a quote for a custom business tool.'
        },
        {
          label: 'AI help',
          note: `AI for business starts at ${en('service-ai-for-business')}. You get a fixed quote before we start.`,
          message: 'Hi Vanaila, I saw your work. I want a quote for AI for business.'
        },
        {
          label: 'Videos',
          note: `Marketing videos start at ${en('service-marketing-videos')}, up to 30 seconds. You approve the script first.`,
          message: 'Hi Vanaila, I saw your work. I want marketing videos.'
        },
        {
          label: 'Mobile app',
          note: `Mobile apps start at ${en('service-mobile-business-app')}. ${fixedQuote}`,
          message: 'Hi Vanaila, I saw your work. I want a quote for a mobile app.'
        },
        {
          label: 'Not sure yet',
          note: "Tell us the problem in a sentence or two. We'll suggest what to build, and quote it before we start.",
          message: "Hi Vanaila, I saw your work. I'm not sure what I need yet. My problem is: "
        }
      ] as Answer[],
      ownHeading: 'Built by us, for you to use.',
      ownLead: 'Our own products and templates. Open one and try it today.',
      closing: 'Your project could be next.'
    },
    own: {
      see: (name: string) => `See ${name}`,
      openTemplate: 'Open the live template',
      shopTemplate: 'Our online shop template',
      websiteTemplate: 'Our website template',
      psikotest: `Our product, from ${priceInMillions.en(productPrices.psikotestMonthlyMillion)} a month`,
      free: 'Our product, free to download',
      product: 'Our own product'
    },
    project: {
      breadcrumb: 'Breadcrumb',
      client: 'Client',
      service: 'Service',
      industry: 'Industry',
      problem: 'The problem',
      built: 'What we built',
      changed: 'What changed',
      result: 'The result',
      tryIt: 'What you can try',
      openSite: 'Open the finished site',
      visitSite: 'Visit the live site',
      closer: 'A closer look.',
      galleryPicture: (title: string, number: number) => `${title}, picture ${number}`,
      cost: 'What would yours cost?',
      send: 'Send this on WhatsApp',
      more: 'See more of our work.',
      all: 'All projects',
      ownClosing: 'Have a look for yourself.',
      message: (title: string, want: string) => `Hi Vanaila, I saw your ${title} project. I want ${want}.`
    },
    services: {
      'service-website-development': {
        cta: 'Get a website like this',
        link: 'How we build business websites',
        cost: `Business websites start at ${en('service-website-development')} for a landing page. ${fixedQuote}`,
        question: 'What should your website do first?',
        answers: [
          ['Show what we offer', 'a website that shows what we offer'],
          ['Bring in bookings', 'a website that brings in bookings'],
          ['Sell products online', 'a website that sells our products'],
          ['Something else', 'a website']
        ],
        closing: 'Your website could look this good.'
      },
      'service-secure-online-shops': {
        cta: 'Get a shop like this',
        link: 'How we build online shops',
        cost: `Online shops start at ${en('service-secure-online-shops')} for a small business. Extra features are quoted before we start.`,
        question: 'What should your shop do first?',
        answers: [
          ['Sell to local buyers', 'an online shop for local buyers'],
          ['Reach buyers abroad', 'an online shop for buyers abroad'],
          ['Add to our marketplace store', 'our own online shop next to our marketplace store'],
          ['Something else', 'an online shop']
        ],
        closing: 'Your shop could look this good.'
      },
      'service-custom-business-tools': {
        cta: 'Get a tool like this',
        link: 'How we build business tools',
        cost: `Custom business tools start at ${en('service-custom-business-tools')}. ${fixedQuote}`,
        question: 'What should your tool fix first?',
        answers: [
          ['Replace our spreadsheets', 'a tool that replaces our spreadsheets'],
          ['Track team targets', 'a tool that tracks team targets'],
          ['Show clear reports', 'a tool that shows clear reports'],
          ['Something else', 'a business tool']
        ],
        closing: 'Your team could have this too.'
      },
      'service-ai-for-business': {
        cta: 'Get AI help like this',
        link: 'How we build AI for business',
        cost: `AI for business starts at ${en('service-ai-for-business')}. You get a fixed quote before we start.`,
        question: 'Which task should AI take first?',
        answers: [
          ['Draft replies', 'AI that drafts our replies'],
          ['Read documents', 'AI that reads our documents'],
          ['Write reports', 'AI that drafts our reports'],
          ['Something else', 'AI for a task in our business']
        ],
        closing: 'Your team could have this help too.'
      },
      'service-marketing-videos': {
        cta: 'Get videos like this',
        link: 'How we make marketing videos',
        cost: `Marketing videos start at ${en('service-marketing-videos')} each. You approve the script before we animate.`,
        question: 'What should your first video do?',
        answers: [
          ['Launch something new', 'a launch video'],
          ['Promote an offer', 'a promo video'],
          ['Explain our product', 'a video that explains our product'],
          ['Something else', 'a marketing video']
        ],
        closing: 'Your brand could have videos too.'
      },
      'service-mobile-business-app': {
        cta: 'Get an app like this',
        link: 'How we build mobile apps',
        cost: `Mobile apps start at ${en('service-mobile-business-app')}. ${fixedQuote}`,
        question: 'What should your app do first?',
        answers: [
          ['Take orders', 'an app that takes orders'],
          ['Take bookings', 'an app that takes bookings'],
          ['Help our team at work', 'an app that helps our team at work'],
          ['Something else', 'a mobile app']
        ],
        closing: 'Your app could be next.'
      },
      'service-official-business-email': {
        cta: 'Set up my business email',
        link: 'How we set up business email',
        cost: `Business email setup starts at ${en('service-official-business-email')}. You get a fixed quote before we start.`,
        question: 'What do you need first?',
        answers: [
          ['Email on our own domain', 'email on our own domain'],
          ['Move our old email', 'to move our old email'],
          ['Something else', 'help with business email']
        ],
        closing: 'Your email could look this official.'
      }
    } as Record<ServiceDetailPageId, ServiceWords>,
    /** What clients said, by project slug. */
    clientQuotes: {
      'maza-adventure': {
        text: 'Excellent service, and fast. Everything I wanted on my business website was delivered well.',
        name: 'Hawin',
        role: 'CEO, Maza Adventure'
      }
    } as Partial<Record<string, ClientQuote>> & { 'maza-adventure': ClientQuote }
  },
  id: {
    seo: {
      title: 'Portofolio Website, Toko Online & Aplikasi | Vanaila',
      description:
        'Portofolio Vanaila: website, toko online, dan aplikasi bisnis yang kami buat, ditambah produk dan template kami sendiri yang bisa Anda coba.'
    },
    name: 'Hasil kerja',
    quote: 'Minta harga',
    quoteMessage: 'Halo Vanaila, saya sudah melihat hasil kerja Anda dan ingin minta harga.',
    reply: replyId,
    seeProject: 'Lihat proyeknya',
    picture: (title) => `Proyek ${title}`,
    list: {
      title: 'Lihat hasil kerja kami sebelum memutuskan.',
      lead: 'Website, toko online, dan aplikasi bisnis yang kami buat. Cari yang mirip kebutuhan Anda, lalu tanyakan harganya.',
      pick: 'Pilih proyek',
      heading: 'Website dan aplikasi yang kami buat.',
      foundHeading: 'Hasil pencarian Anda.',
      searchLabel: 'Cari proyek',
      searchExample: 'Coba “wisata”',
      all: 'Semua hasil kerja',
      found: (count, topic, query) => `${count} proyek${topic ? ` tentang ${topic}` : ''}${query ? ` untuk “${query}”` : ''}`,
      nothing: 'Belum ada yang seperti itu.',
      empty: 'Belum ada proyek di sini.',
      nothingText: 'Ceritakan yang Anda bayangkan. Kami jawab apakah bisa dibuat dan mulai dari harga berapa.',
      nothingCta: 'Tanya lewat WhatsApp',
      nothingMessage: (subject) => `Halo Vanaila, saya mencari proyek seperti: ${subject}. Apakah bisa dibuatkan?`,
      showAll: 'Tampilkan semua',
      needHeading: 'Apa yang ingin Anda buat?',
      needs: [
        {
          label: 'Website bisnis',
          note: `Website bisnis mulai ${id('service-website-development')} untuk landing page. ${fixedQuoteId}`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya ingin minta harga untuk website bisnis.'
        },
        {
          label: 'Toko online',
          note: `Toko online mulai ${id('service-secure-online-shops')} untuk usaha kecil. Fitur tambahan kami hitung sebelum mulai.`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya ingin minta harga untuk toko online.'
        },
        {
          label: 'Aplikasi internal',
          note: `Aplikasi internal mulai ${id('service-custom-business-tools')}. ${fixedQuoteId}`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya ingin minta harga untuk aplikasi internal.'
        },
        {
          label: 'Bantuan AI',
          note: `AI untuk bisnis mulai ${id('service-ai-for-business')}. Harga pastinya Anda terima sebelum kami mulai.`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya ingin minta harga untuk AI bisnis.'
        },
        {
          label: 'Video',
          note: `Video marketing mulai ${id('service-marketing-videos')}, sampai 30 detik. Naskahnya Anda setujui dulu.`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya mau video marketing.'
        },
        {
          label: 'Aplikasi mobile',
          note: `Aplikasi mobile mulai ${id('service-mobile-business-app')}. ${fixedQuoteId}`,
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya ingin minta harga untuk aplikasi mobile.'
        },
        {
          label: 'Belum yakin',
          note: 'Ceritakan masalahnya dalam satu atau dua kalimat. Kami sarankan apa yang perlu dibuat, lengkap dengan harganya sebelum kami mulai.',
          message: 'Halo Vanaila, saya sudah melihat hasil kerja Anda. Saya belum yakin butuh apa. Masalah saya: '
        }
      ],
      ownHeading: 'Buatan kami, untuk Anda pakai.',
      ownLead: 'Produk dan template kami sendiri. Buka salah satu dan coba hari ini.',
      closing: 'Proyek Anda bisa jadi berikutnya.'
    },
    own: {
      see: (name) => `Lihat ${name}`,
      openTemplate: 'Buka templatenya',
      shopTemplate: 'Template toko online kami',
      websiteTemplate: 'Template website kami',
      psikotest: `Produk kami, mulai ${priceInMillions.id(productPrices.psikotestMonthlyMillion)} per bulan`,
      free: 'Produk kami, gratis diunduh',
      product: 'Produk kami sendiri'
    },
    project: {
      breadcrumb: 'Posisi halaman',
      client: 'Klien',
      service: 'Layanan',
      industry: 'Bidang',
      problem: 'Masalahnya',
      built: 'Yang kami buat',
      changed: 'Yang berubah',
      result: 'Hasilnya',
      tryIt: 'Yang bisa Anda coba',
      openSite: 'Buka website jadinya',
      visitSite: 'Kunjungi websitenya',
      closer: 'Lihat lebih dekat.',
      galleryPicture: (title, number) => `${title}, gambar ${number}`,
      cost: 'Berapa biaya untuk Anda?',
      send: 'Kirim lewat WhatsApp',
      more: 'Lihat hasil kerja kami yang lain.',
      all: 'Semua proyek',
      ownClosing: 'Silakan lihat sendiri.',
      message: (title, want) => `Halo Vanaila, saya sudah melihat proyek ${title}. Saya mau ${want}.`
    },
    services: {
      'service-website-development': {
        cta: 'Saya mau website seperti ini',
        link: 'Cara kami membuat website bisnis',
        cost: `Website bisnis mulai ${id('service-website-development')} untuk landing page. ${fixedQuoteId}`,
        question: 'Apa tugas utama website Anda?',
        answers: [
          ['Menampilkan layanan kami', 'website yang menampilkan layanan kami'],
          ['Mendatangkan booking', 'website yang mendatangkan booking'],
          ['Menjual produk online', 'website yang menjual produk kami'],
          ['Lainnya', 'website']
        ],
        closing: 'Website Anda bisa sebagus ini.'
      },
      'service-secure-online-shops': {
        cta: 'Saya mau toko seperti ini',
        link: 'Cara kami membuat toko online',
        cost: `Toko online mulai ${id('service-secure-online-shops')} untuk usaha kecil. Fitur tambahan kami hitung sebelum mulai.`,
        question: 'Apa tugas utama toko Anda?',
        answers: [
          ['Menjual ke pembeli lokal', 'toko online untuk pembeli lokal'],
          ['Menjangkau pembeli luar negeri', 'toko online untuk pembeli luar negeri'],
          ['Melengkapi toko di marketplace', 'toko online sendiri di samping toko marketplace kami'],
          ['Lainnya', 'toko online']
        ],
        closing: 'Toko Anda bisa sebagus ini.'
      },
      'service-custom-business-tools': {
        cta: 'Saya mau aplikasi seperti ini',
        link: 'Cara kami membuat aplikasi internal',
        cost: `Aplikasi internal mulai ${id('service-custom-business-tools')}. ${fixedQuoteId}`,
        question: 'Apa yang perlu dibereskan dulu?',
        answers: [
          ['Mengganti spreadsheet kami', 'aplikasi pengganti spreadsheet kami'],
          ['Memantau target tim', 'aplikasi untuk memantau target tim'],
          ['Menampilkan laporan yang jelas', 'aplikasi dengan laporan yang jelas'],
          ['Lainnya', 'aplikasi internal']
        ],
        closing: 'Tim Anda juga bisa punya yang seperti ini.'
      },
      'service-ai-for-business': {
        cta: 'Saya mau AI seperti ini',
        link: 'Cara kami membuat AI untuk bisnis',
        cost: `AI untuk bisnis mulai ${id('service-ai-for-business')}. Harga pastinya Anda terima sebelum kami mulai.`,
        question: 'Tugas apa yang diserahkan ke AI dulu?',
        answers: [
          ['Menulis draf balasan', 'AI yang menulis draf balasan kami'],
          ['Membaca dokumen', 'AI yang membaca dokumen kami'],
          ['Menulis laporan', 'AI yang menulis draf laporan kami'],
          ['Lainnya', 'AI untuk satu tugas di bisnis kami']
        ],
        closing: 'Tim Anda juga bisa dibantu seperti ini.'
      },
      'service-marketing-videos': {
        cta: 'Saya mau video seperti ini',
        link: 'Cara kami membuat video marketing',
        cost: `Video marketing mulai ${id('service-marketing-videos')} per video. Naskahnya Anda setujui sebelum kami membuat animasinya.`,
        question: 'Untuk apa video pertama Anda?',
        answers: [
          ['Meluncurkan yang baru', 'video peluncuran'],
          ['Mempromosikan penawaran', 'video promo'],
          ['Menjelaskan produk kami', 'video yang menjelaskan produk kami'],
          ['Lainnya', 'video marketing']
        ],
        closing: 'Merek Anda juga bisa punya video.'
      },
      'service-mobile-business-app': {
        cta: 'Saya mau aplikasi seperti ini',
        link: 'Cara kami membuat aplikasi mobile',
        cost: `Aplikasi mobile mulai ${id('service-mobile-business-app')}. ${fixedQuoteId}`,
        question: 'Apa tugas utama aplikasi Anda?',
        answers: [
          ['Menerima pesanan', 'aplikasi untuk menerima pesanan'],
          ['Menerima booking', 'aplikasi untuk menerima booking'],
          ['Membantu tim bekerja', 'aplikasi yang membantu tim kami bekerja'],
          ['Lainnya', 'aplikasi mobile']
        ],
        closing: 'Aplikasi Anda bisa jadi berikutnya.'
      },
      'service-official-business-email': {
        cta: 'Buatkan email bisnis saya',
        link: 'Cara kami menyiapkan email bisnis',
        cost: `Setup email bisnis mulai ${id('service-official-business-email')}. Harga pastinya Anda terima sebelum kami mulai.`,
        question: 'Apa yang Anda perlukan dulu?',
        answers: [
          ['Email dengan domain sendiri', 'email dengan domain sendiri'],
          ['Memindahkan email lama', 'memindahkan email lama kami'],
          ['Lainnya', 'dibantu soal email bisnis']
        ],
        closing: 'Email Anda bisa terlihat seresmi ini.'
      }
    },
    clientQuotes: {
      'maza-adventure': {
        text: 'Pelayanannya bagus dan cepat. Semua yang saya inginkan untuk website bisnis saya dikerjakan dengan baik.',
        name: 'Hawin',
        role: 'CEO, Maza Adventure'
      }
    }
  }
});
