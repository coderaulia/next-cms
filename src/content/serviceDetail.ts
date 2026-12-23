import { priceInMillions } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

// The words of ServiceDetailPageView itself, shared by the five service pages.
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
    email: {
      label: 'Try your business name',
      hello: 'hello',
      note: 'Examples only. Your address depends on the domain you own or register.',
      message: (business: string) => `Hi Vanaila, I want business email${business ? ` for ${business}` : ' on my own domain'}.`,
      ask: 'Ask for this address'
    }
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
    email: {
      label: 'Coba dengan nama bisnis Anda',
      hello: 'halo',
      note: 'Hanya contoh. Alamat Anda tergantung domain yang Anda miliki atau daftarkan.',
      message: (business) => `Halo Vanaila, saya mau email bisnis${business ? ` untuk ${business}` : ' dengan domain sendiri'}.`,
      ask: 'Minta alamat ini'
    }
  }
});
