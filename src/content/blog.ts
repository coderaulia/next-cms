import { defineCopy } from '@/i18n/pageCopy';

const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;

/** The words around the blog posts. The posts are in the CMS; their Indonesian versions are in postsId.ts. */
export const blogCopy = defineCopy({
  en: {
    seo: {
      title: 'Insights: Web Development, SEO and Custom Software Notes',
      description:
        'Short, practical posts on web development, SEO, website performance and custom software, so you know what to ask for before you pay.'
    },
    name: 'Insights',
    minRead: (minutes: number) => `${minutes} min read`,
    list: {
      title: 'Read this before you build.',
      lead: 'Short, practical notes on websites and online content, so you know what to ask for before you pay for it.',
      searchLabel: 'Search posts',
      searchExample: 'Search by word or topic',
      search: 'Search',
      topics: 'Filter by topic',
      allPosts: 'All posts',
      moreTopics: 'More topics',
      pages: 'Pages',
      page: (number: number) => `Page ${number}`,
      previous: 'Previous',
      next: 'Next',
      read: (minutes: number) => `Read it in ${count(minutes, 'minute', 'minutes')}`,
      found: (posts: number, topic: string, query: string) =>
        `${count(posts, 'post', 'posts')}${topic ? ` in ${topic}` : ''}${query ? ` for “${query}”` : ''}`,
      nothing: 'No post on that yet.',
      empty: 'The first post is on its way.',
      nothingText: "Send us the question instead. We'll answer it on WhatsApp.",
      send: 'Send my question',
      showAll: 'Show everything',
      askAbout: (subject: string) => `Hi Vanaila, I have a question about: ${subject}.`
    },
    ask: {
      title: 'What do you want answered?',
      text: 'Pick a question or bring your own. You get a reply on WhatsApp, and your question may become the next post.',
      question: "I'd like to know",
      options: [
        { label: 'What a website should cost', message: 'Hi Vanaila, I have a question: what should a website cost?' },
        { label: 'How to leave spreadsheets', message: 'Hi Vanaila, I have a question: how do we move our work out of spreadsheets?' },
        { label: 'How to test job candidates', message: 'Hi Vanaila, I have a question: how do we test job candidates?' },
        { label: 'How to stop losing leads', message: 'Hi Vanaila, I have a question: how do we stop losing leads?' },
        { label: 'Something else', message: 'Hi Vanaila, I have a question about my business.' }
      ]
    },
    listClosing: {
      title: 'Done reading? Let us build it.',
      message: 'Hi Vanaila, I read your posts and I want a quote.',
      note: 'Fixed quote before any work starts.'
    },
    quote: 'Ask for a quote',
    post: {
      breadcrumb: 'Breadcrumb',
      tags: 'Topics in this post',
      shareTitle: 'Know someone who needs this?',
      shareOn: (place: string) => (place === 'Email' ? 'Share by Email' : `Share on ${place}`),
      quoteMessage: (title: string) => `Hi Vanaila, I read "${title}". I want a quote for a website.`,
      buildTitle: 'Rather have us build it?',
      buildText: (price: string) => `Landing pages start at ${price}. You get a fixed quote before we start, and the code is yours.`,
      designTitle: 'Start from a ready design',
      tryLive: 'Try it live',
      stuckTitle: 'Stuck on your own website?',
      stuckText: "Tell us what you sell and what isn't working. A founder reads it and replies within 24 business hours.",
      questionLabel: 'Your question',
      questionExample: 'We sell catering packages. People visit the page but nobody asks for a price.',
      questionIntro: (title: string) => `Hi Vanaila, I read "${title}"`,
      questionEmpty: ' and I have a question.',
      sendWhatsApp: 'Send it on WhatsApp',
      next: 'Read next.',
      closing: 'Get a website that earns its keep.',
      from: (price: string) => `Landing pages from ${price}.`
    }
  },
  id: {
    seo: {
      title: 'Artikel: Website, Toko Online, SEO & Software Bisnis | Vanaila',
      description:
        'Artikel singkat dan praktis tentang website, toko online, SEO, HR, dan software bisnis, supaya Anda tahu apa yang perlu diminta sebelum membayar.'
    },
    name: 'Artikel',
    minRead: (minutes: number) => `${minutes} menit baca`,
    list: {
      title: 'Baca ini sebelum membuat website.',
      lead: 'Catatan singkat dan praktis, supaya Anda tahu apa yang perlu diminta sebelum membayar.',
      searchLabel: 'Cari artikel',
      searchExample: 'Cari kata atau topik',
      search: 'Cari',
      topics: 'Saring menurut topik',
      allPosts: 'Semua artikel',
      moreTopics: 'Topik lain',
      pages: 'Halaman',
      page: (number: number) => `Halaman ${number}`,
      previous: 'Sebelumnya',
      next: 'Berikutnya',
      read: (minutes: number) => `Baca dalam ${minutes} menit`,
      found: (posts: number, topic: string, query: string) =>
        `${posts} artikel${topic ? ` tentang ${topic}` : ''}${query ? ` untuk “${query}”` : ''}`,
      nothing: 'Belum ada artikel tentang itu.',
      empty: 'Artikel pertama segera terbit.',
      nothingText: 'Kirim saja pertanyaannya. Kami jawab lewat WhatsApp.',
      send: 'Kirim pertanyaan saya',
      showAll: 'Tampilkan semua',
      askAbout: (subject: string) => `Halo Vanaila, saya punya pertanyaan tentang: ${subject}.`
    },
    ask: {
      title: 'Apa yang ingin Anda tanyakan?',
      text: 'Pilih satu pertanyaan atau tulis sendiri. Kami balas di WhatsApp, dan pertanyaan Anda bisa jadi artikel berikutnya.',
      question: 'Saya ingin tahu',
      options: [
        { label: 'Biaya membuat website', message: 'Halo Vanaila, saya mau tanya: berapa biaya membuat website?' },
        { label: 'Cara lepas dari spreadsheet', message: 'Halo Vanaila, saya mau tanya: bagaimana memindahkan pekerjaan kami dari spreadsheet?' },
        { label: 'Cara mengetes pelamar', message: 'Halo Vanaila, saya mau tanya: bagaimana cara mengetes pelamar kerja?' },
        { label: 'Supaya prospek tidak hilang', message: 'Halo Vanaila, saya mau tanya: bagaimana supaya prospek tidak hilang?' },
        { label: 'Hal lain', message: 'Halo Vanaila, saya punya pertanyaan tentang bisnis saya.' }
      ]
    },
    listClosing: {
      title: 'Sudah baca? Biar kami yang buat.',
      message: 'Halo Vanaila, saya sudah membaca artikelnya dan ingin minta harga.',
      note: 'Harga pasti sebelum pekerjaan dimulai.'
    },
    quote: 'Minta harga',
    post: {
      breadcrumb: 'Posisi halaman',
      tags: 'Topik artikel ini',
      shareTitle: 'Ada teman yang perlu membaca ini?',
      shareOn: (place: string) => (place === 'Email' ? 'Bagikan lewat Email' : `Bagikan ke ${place}`),
      quoteMessage: (title: string) => `Halo Vanaila, saya membaca "${title}". Saya ingin minta harga untuk website.`,
      buildTitle: 'Mau kami yang buat?',
      buildText: (price: string) => `Landing page mulai ${price}. Anda menerima harga pasti sebelum kami mulai, dan kodenya milik Anda.`,
      designTitle: 'Mulai dari desain siap pakai',
      tryLive: 'Coba langsung',
      stuckTitle: 'Ada kendala dengan website Anda?',
      stuckText: 'Ceritakan apa yang Anda jual dan apa yang tidak berjalan. Pendiri kami membacanya dan membalas dalam 24 jam kerja.',
      questionLabel: 'Pertanyaan Anda',
      questionExample: 'Kami menjual paket katering. Halamannya ramai, tapi tidak ada yang menanyakan harga.',
      questionIntro: (title: string) => `Halo Vanaila, saya membaca "${title}"`,
      questionEmpty: ' dan punya pertanyaan.',
      sendWhatsApp: 'Kirim lewat WhatsApp',
      next: 'Baca juga.',
      closing: 'Punya website yang menghasilkan.',
      from: (price: string) => `Landing page mulai ${price}.`
    }
  }
});
