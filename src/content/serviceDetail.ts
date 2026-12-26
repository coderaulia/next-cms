import { priceInMillions } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

// The words of ServiceDetailPageView itself, shared by the service pages.
export const serviceDetailCopy = defineCopy({
  en: {
    million: priceInMillions.en,
    from: 'From',
    fromPrice: (price: string) => `From ${price}`,
    quote: 'Get a quote',
    seePlans: 'See the plans',
    whyFallback: 'What you get.',
    stepsFallback: 'How it goes.',
    closingFallback: 'Tell us what you need.',
    reply: 'A founder replies within 24 business hours.',
    question: (noun: string) => `Hi Vanaila, I have a question about: ${noun}.`,
    customerQuote: 'Excellent service, and fast. Everything I wanted on my business website was delivered well.',
    moreWork: 'More work like this',
    plan: {
      custom: 'Custom quote',
      priced: 'Priced for you',
      ask: 'Ask about this plan',
      message: (plan: string, noun: string, need: string) =>
        `Hi Vanaila, I am interested in the ${plan} plan (${noun}).${need ? ` What I need: ${need}.` : ''}`
    },
    app: {
      heading: 'App or website?',
      hint: 'Pick what you need. We’ll tell you honestly.',
      needs: {
        offline: 'Works without signal',
        push: 'Sends notifications',
        daily: 'Opened every day',
        search: 'Found through Google',
        info: 'Shows our services'
      },
      empty: 'Pick at least one and we’ll tell you what fits.',
      isApp: 'Sounds like an app.',
      seePlan: (plan: string, price: string) => `Look at the ${plan} plan${price ? `, from ${price}` : ''}.`,
      addWebsite: 'Add a website if people should find you through Google.',
      both: 'Both could work.',
      websiteFirst: (price: string) => `A website is the smaller first step, from ${price}.`,
      maybeApp: 'An app could fit.',
      startWith: (plan: string, price: string) => `Start with the ${plan} plan${price ? `, from ${price}` : ''}.`,
      isWebsite: 'A website may do the job,',
      websitePrice: (price: string) => `from ${price}.`,
      seeWebsites: 'See website plans',
      message: (needs: string) => `Hi Vanaila, do I need an app or a website?${needs ? ` What I need: ${needs}.` : ''}`,
      send: 'Send this on WhatsApp'
    },
    ai: {
      heading: 'Show me an example from',
      input: 'What goes in',
      output: 'What AI prepares',
      note: 'A prepared example. Yours would use your own format and rules.',
      message: (task: string) => `Hi Vanaila, I want AI to help with this task: ${task}.`,
      ask: 'Ask about this task',
      tasks: [
        {
          team: 'Sales',
          task: 'write follow-up messages',
          raw: 'met bu Rina, likes plan B, worried about setup time, call again tues',
          draft: ['Hi Bu Rina, thank you for your time today.', 'You asked how long the setup takes. I’ll send you the schedule for plan B.', 'May I call you again on Tuesday?']
        },
        {
          team: 'Customer service',
          task: 'sort messages and draft replies',
          raw: 'order arrived but one item missing, the blue one!! pls check',
          draft: ['Topic: missing item', 'Priority: today', 'Reply: Sorry about that. Could you send your order number? We’ll check the blue item right away.']
        },
        {
          team: 'Finance',
          task: 'read receipts and invoices',
          raw: 'Photo: Toko Maju 12/1, paper 2 x 55.000, ink 120.000, total 230.000',
          draft: ['Vendor: Toko Maju', 'Date: 12 January', 'Total: Rp230.000', 'Category: office supplies']
        },
        {
          team: 'HR',
          task: 'summarise interviews and assessments',
          raw: 'good w customers, 3 yrs in a shop, never used a CRM, can start feb',
          draft: ['Strength: three years of serving customers in a shop', 'Gap: has not used a CRM', 'Can start: February', 'Decision: left to you']
        },
        {
          team: 'Operations',
          task: 'turn meeting notes into tasks',
          raw: 'budi fixes stock list by fri, dewi asks suppliers for prices, still no decision on warehouse',
          draft: ['Budi: fix the stock list by Friday', 'Dewi: ask suppliers for their prices', 'Still open: the warehouse']
        },
        {
          team: 'Marketing',
          task: 'write product descriptions and captions',
          raw: 'cotton shirt, 4 colours, S to XXL, for work',
          draft: ['A cotton shirt for your work week.', 'Pick from four colours, in sizes S to XXL.', 'Which colour would you wear on Monday?']
        }
      ]
    },
    email: {
      label: 'Try your business name',
      hello: 'hello',
      note: 'Examples only. Your address depends on the domain you own or register.',
      message: (business: string) => `Hi Vanaila, I want business email${business ? ` for ${business}` : ' on my own domain'}.`,
      domainMessage: (domain: string) => `Hi Vanaila, I want business email on ${domain}.`,
      ask: 'Ask for this address'
    },
    domain: {
      heading: 'Is your name still free?',
      lead: 'Your website needs an address. Type your business name and see if someone already has it.',
      label: 'Your business name',
      check: 'Check domain',
      checking: 'Asking the registries…',
      invalid: 'Type a business name or a domain, with at least two letters.',
      failed: 'The check isn’t working right now. Send us the name and we’ll look it up for you.',
      free: 'Not registered yet',
      taken: 'Already registered',
      unknown: 'No answer from the registry',
      since: (month: string) => `since ${month}`,
      until: (month: string) => `until ${month}`,
      at: (registrar: string) => `at ${registrar}`,
      papers: 'Needs your business documents',
      choose: 'Use this one',
      chosen: 'Your pick',
      allTaken: 'All taken. If one is yours, we can use it. If not, try adding your city or what you sell.',
      note: 'Checked just now at the domain registries. A name is only yours once it is registered.',
      message: (domain: string) => `Hi Vanaila, I want a website on ${domain}.`,
      ask: 'Ask for this domain',
      askOther: 'Ask us about this name'
    },
    concepts: {
      heading: 'No domain yet? Go live anyway.',
      lead: 'Your site can start at vanaila.com/w/your-business. When your own domain is ready we move the site there, and the old address sends people to the new one.',
      label: 'Your business name',
      points: ['Free hosting for the first year, included in your project fee', 'Business email needs your own domain'],
      shopPoint: 'Shops with automatic payments need their own domain',
      message: (address: string) => `Hi Vanaila, I don’t have a domain yet. I want my site at ${address}.`,
      ask: 'Ask for this address',
      examples: 'Two projects you can open now',
      hosting: 'No domain yet? Hosting at vanaila.com/w/your-business is free for the first year.',
      hostingLink: 'How it works',
      toolsHeading: 'Two projects you can try first.',
      toolsLead: 'Both tools work. Click anything: nothing you type leaves your browser.',
      note: 'We made up these companies to show our work. The pages are in Indonesian.',
      open: 'Open it',
      study: 'Why we built it this way',
      about: {
        'tilu-rupa': 'A creative agency in Bandung, with prices and a brief builder',
        'sawindra-lestari': 'A palm oil company, with jobs, reports and complaints',
        sandangkala: 'A clothing shop with a size finder and stock per size',
        embunara: 'A skincare shop with a quiz that suggests a routine',
        'dermaga-dingin': 'Cold storage: what to pick first, room temperature, billing',
        'alat-tegap': 'Heavy equipment rental: bookings, service hours, invoices'
      } as Record<string, string>
    },
    apps: {
      heading: 'Six apps you can tap right now.',
      lead: 'Each one is a working sample with its own look. Open it on your phone and try it.',
      open: 'Try this app',
      all: 'See all app designs'
    },
    openDesign: (name: string) => `Try this design: ${name}`
  },
  id: {
    million: priceInMillions.id,
    from: 'Mulai',
    fromPrice: (price) => `Mulai ${price}`,
    quote: 'Minta penawaran',
    seePlans: 'Lihat paketnya',
    whyFallback: 'Yang Anda dapatkan.',
    stepsFallback: 'Begini prosesnya.',
    closingFallback: 'Ceritakan kebutuhan Anda.',
    reply: 'Pendiri kami membalas dalam 24 jam kerja.',
    question: (noun) => `Halo Vanaila, saya punya pertanyaan tentang ${noun}.`,
    customerQuote:
      'Pelayanan sangat bagus dan cepat, apa yang saya mau di website usaha saya bisa di\u2011deliver dengan baik.',
    moreWork: 'Hasil kerja serupa',
    plan: {
      custom: 'Sesuai kebutuhan',
      priced: 'Harga khusus',
      ask: 'Tanya paket ini',
      message: (plan, noun, need) =>
        `Halo Vanaila, saya tertarik dengan paket ${plan} (${noun}).${need ? ` Kebutuhan saya: ${need}.` : ''}`
    },
    app: {
      heading: 'Aplikasi atau website?',
      hint: 'Pilih kebutuhan Anda. Kami jawab dengan jujur.',
      needs: {
        offline: 'Bisa dipakai tanpa sinyal',
        push: 'Mengirim notifikasi',
        daily: 'Dibuka setiap hari',
        search: 'Ditemukan lewat Google',
        info: 'Menampilkan layanan kami'
      },
      empty: 'Pilih minimal satu, dan kami beri tahu mana yang cocok.',
      isApp: 'Sepertinya Anda butuh aplikasi.',
      seePlan: (plan, price) => `Lihat paket ${plan}${price ? `, mulai ${price}` : ''}.`,
      addWebsite: 'Tambahkan website kalau orang perlu menemukan Anda lewat Google.',
      both: 'Keduanya bisa cocok.',
      websiteFirst: (price) => `Website adalah langkah pertama yang lebih ringan, mulai ${price}.`,
      maybeApp: 'Aplikasi bisa cocok.',
      startWith: (plan, price) => `Mulai dari paket ${plan}${price ? `, mulai ${price}` : ''}.`,
      isWebsite: 'Website mungkin sudah cukup,',
      websitePrice: (price) => `mulai ${price}.`,
      seeWebsites: 'Lihat paket website',
      message: (needs) => `Halo Vanaila, saya butuh aplikasi atau website?${needs ? ` Kebutuhan saya: ${needs}.` : ''}`,
      send: 'Kirim lewat WhatsApp'
    },
    ai: {
      heading: 'Tunjukkan contoh dari',
      input: 'Yang masuk',
      output: 'Yang disiapkan AI',
      note: 'Contoh yang sudah disiapkan. Punya Anda memakai format dan aturan sendiri.',
      message: (task) => `Halo Vanaila, saya mau AI membantu tugas ini: ${task}.`,
      ask: 'Tanya soal tugas ini',
      tasks: [
        {
          team: 'Penjualan',
          task: 'menulis pesan tindak lanjut',
          raw: 'ketemu bu Rina, suka paket B, khawatir lama pemasangan, telp lagi selasa',
          draft: ['Halo Bu Rina, terima kasih atas waktunya hari ini.', 'Ibu menanyakan lama pemasangan. Saya kirimkan jadwal untuk paket B.', 'Boleh saya telepon lagi hari Selasa?']
        },
        {
          team: 'Layanan pelanggan',
          task: 'memilah pesan dan menyiapkan balasan',
          raw: 'pesanan sampai tapi kurang satu, yang biru!! tolong dicek',
          draft: ['Topik: barang kurang', 'Prioritas: hari ini', 'Balasan: Mohon maaf, Kak. Boleh kirim nomor pesanannya? Barang yang biru langsung kami cek.']
        },
        {
          team: 'Keuangan',
          task: 'membaca nota dan faktur',
          raw: 'Foto: Toko Maju 12/1, kertas 2 x 55.000, tinta 120.000, total 230.000',
          draft: ['Penjual: Toko Maju', 'Tanggal: 12 Januari', 'Total: Rp230.000', 'Kategori: perlengkapan kantor']
        },
        {
          team: 'HR',
          task: 'merangkum wawancara dan asesmen',
          raw: 'bagus ke pelanggan, 3 thn di toko, belum pernah pakai CRM, bisa mulai feb',
          draft: ['Kekuatan: tiga tahun melayani pelanggan di toko', 'Kekurangan: belum pernah memakai CRM', 'Bisa mulai: Februari', 'Keputusan: di tangan Anda']
        },
        {
          team: 'Operasional',
          task: 'mengubah catatan rapat menjadi daftar tugas',
          raw: 'budi beresin daftar stok sblm jumat, dewi tanya harga ke supplier, gudang blm diputuskan',
          draft: ['Budi: rapikan daftar stok sebelum Jumat', 'Dewi: tanyakan harga ke supplier', 'Belum diputuskan: gudang']
        },
        {
          team: 'Pemasaran',
          task: 'menulis deskripsi produk dan caption',
          raw: 'kemeja katun, 4 warna, S sampai XXL, buat kerja',
          draft: ['Kemeja katun untuk hari kerja Anda.', 'Pilih dari empat warna, ukuran S sampai XXL.', 'Warna apa yang mau Anda pakai hari Senin?']
        }
      ]
    },
    email: {
      label: 'Coba dengan nama bisnis Anda',
      hello: 'halo',
      note: 'Hanya contoh. Alamat Anda tergantung domain yang Anda miliki atau daftarkan.',
      message: (business) => `Halo Vanaila, saya mau email bisnis${business ? ` untuk ${business}` : ' dengan domain sendiri'}.`,
      domainMessage: (domain) => `Halo Vanaila, saya mau email bisnis dengan domain ${domain}.`,
      ask: 'Minta alamat ini'
    },
    domain: {
      heading: 'Nama Anda masih tersedia?',
      lead: 'Website Anda perlu alamat. Ketik nama bisnis Anda dan lihat apakah sudah ada yang memakainya.',
      label: 'Nama bisnis Anda',
      check: 'Cek domain',
      checking: 'Bertanya ke registri domain…',
      invalid: 'Ketik nama bisnis atau domain, minimal dua huruf.',
      failed: 'Pengecekan sedang bermasalah. Kirim namanya ke kami, nanti kami cekkan.',
      free: 'Belum terdaftar',
      taken: 'Sudah terdaftar',
      unknown: 'Registri tidak menjawab',
      since: (month) => `sejak ${month}`,
      until: (month) => `sampai ${month}`,
      at: (registrar) => `di ${registrar}`,
      papers: 'Perlu dokumen usaha Anda',
      choose: 'Pakai ini',
      chosen: 'Pilihan Anda',
      allTaken: 'Semua sudah terdaftar. Kalau salah satunya milik Anda, bisa kami pakai. Kalau bukan, coba tambahkan nama kota atau produk Anda.',
      note: 'Baru saja dicek ke registri domain. Nama baru menjadi milik Anda setelah didaftarkan.',
      message: (domain) => `Halo Vanaila, saya mau website dengan domain ${domain}.`,
      ask: 'Minta domain ini',
      askOther: 'Tanya soal nama ini'
    },
    concepts: {
      heading: 'Belum punya domain? Tetap bisa online.',
      lead: 'Website Anda bisa tayang dulu di vanaila.com/w/nama-bisnis. Saat domain Anda siap, kami pindahkan, dan alamat lamanya otomatis mengarah ke yang baru.',
      label: 'Nama bisnis Anda',
      points: ['Hosting gratis di tahun pertama, sudah termasuk biaya proyek', 'Email bisnis tetap perlu domain sendiri'],
      shopPoint: 'Toko dengan pembayaran otomatis perlu domain sendiri',
      message: (address) => `Halo Vanaila, saya belum punya domain. Saya mau website di ${address}.`,
      ask: 'Minta alamat ini',
      examples: 'Dua proyek yang bisa Anda buka sekarang',
      hosting: 'Belum punya domain? Hosting di vanaila.com/w/nama-bisnis gratis di tahun pertama.',
      hostingLink: 'Lihat caranya',
      toolsHeading: 'Dua proyek yang bisa Anda coba dulu.',
      toolsLead: 'Keduanya bisa dipakai. Klik apa saja: yang Anda ketik tidak dikirim ke mana pun.',
      note: 'Perusahaannya fiktif, kami buat untuk menunjukkan hasil kerja kami.',
      open: 'Buka',
      study: 'Alasan kami merancangnya begini',
      about: {
        'tilu-rupa': 'Agensi kreatif di Bandung, lengkap dengan harga dan penyusun brief',
        'sawindra-lestari': 'Perusahaan sawit, dengan lowongan, laporan, dan pengaduan',
        sandangkala: 'Toko baju dengan pencari ukuran dan stok per ukuran',
        embunara: 'Toko skincare dengan kuis yang menyarankan rutinitas',
        'dermaga-dingin': 'Gudang beku: mana yang diambil dulu, suhu ruang, tagihan',
        'alat-tegap': 'Sewa alat berat: jadwal, jam servis, tagihan'
      }
    },
    apps: {
      heading: 'Enam aplikasi yang bisa Anda coba sekarang.',
      lead: 'Setiap contoh bisa dipakai dan punya gayanya sendiri. Buka di HP Anda dan coba.',
      open: 'Coba aplikasinya',
      all: 'Lihat semua desain aplikasi'
    },
    openDesign: (name) => `Coba desain ini: ${name}`
  }
});
