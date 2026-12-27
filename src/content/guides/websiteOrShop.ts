import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

import type { Guide, GuideCopy } from './types';

const site = 'service-website-development';
const shop = 'service-secure-online-shops';
const en = { site: priceInMillions.en(servicePricesMillion[site], site), shop: priceInMillions.en(servicePricesMillion[shop], shop) };
const id = { site: priceInMillions.id(servicePricesMillion[site]), shop: priceInMillions.id(servicePricesMillion[shop]) };

export const websiteOrShop: Guide = {
  slug: 'website-or-online-shop',
  tone: 'mango',
  published: '2026-12-27',
  updated: '2026-12-27',
  services: [site, shop],
  copy: defineCopy<GuideCopy>({
    en: {
      seo: {
        title: 'Website or Online Shop? A Guide for Small Businesses | Vanaila',
        description: 'Do you need a landing page, a website or an online shop? Compare them, count what each one costs you, and see when you need none of them yet. Free PDF.'
      },
      title: 'A website or an online shop?',
      lead: 'How to choose what your business needs now, what to prepare, and what to ask before you pay anyone.',
      reader: 'For owners who sell through chat, Instagram or a marketplace',
      sections: [
        {
          title: 'Start with what people should do',
          text: `Most people start with “we need a website”. Start one step earlier: what should a visitor do when they arrive?

- **Contact you.** You sell a service, or every order is different. You need a website that explains and convinces.
- **Order and pay alone.** You sell the same products again and again. You need a shop.
- **Say yes to one offer.** You have one event, one course or one advertisement. You need a single page.

If you cannot choose one, look at your last 20 sales. What did those people do just before they bought?`
        },
        {
          title: 'Four ways to sell, side by side',
          table: {
            head: ['', 'Works well when', 'Falls short when'],
            rows: [
              ['Chat and Instagram', 'You are testing an idea, or have a few orders a day', 'People search for you on Google, or you answer the same questions all day'],
              ['Marketplace', 'Buyers do not know you yet', 'The same people come back, and you still pay a fee for each order'],
              ['Landing page or website', 'People compare you with others before they call', 'They want to pay right away, at night, without a chat'],
              ['Your own online shop', 'You have fixed products and customers who return', 'You have no visitors yet, and no time to bring them in']
            ]
          },
          after: 'You do not have to pick only one. Many businesses keep the marketplace for new buyers and use their own shop for people who already know them.'
        },
        {
          title: 'Are you ready for your own shop?',
          text: 'Tick what is true today.',
          checks: [
            'Our prices are fixed, or easy to work out',
            'We know the stock and weight of each product',
            'We have clear photos of our best products',
            'At least some customers buy more than once',
            'Someone can handle orders every working day',
            'We know how we handle returns and refunds'
          ],
          after: `**Five or six:** a shop can start working for you soon. **Three or four:** start small, with your best ten products. **Fewer:** begin with a website and WhatsApp, and collect the missing pieces first.`
        },
        {
          title: 'What it really costs',
          text: `The price of building it is only the first part. Ask for all of these before you compare offers:

- **Building:** once. With us, a website starts from ${en.site} and an online shop from ${en.shop}.
- **Domain and hosting:** every year. Ask for the price of the second year too, because the first is often cheaper.
- **Payment fees:** a shop pays the payment company for each transaction.
- **Care:** updates, backups and small changes. Someone has to do them.
- **Your own time:** texts, photos, prices and answering orders.

Then count what you pay now. Take last month’s report from the marketplace: what buyers paid, minus what reached your bank account. That difference, and the hours you spend in chat, is what you can compare it with.`
        },
        {
          title: 'What a good page needs',
          text: `Visitors decide quickly, usually on a phone. Whatever you build, check these:

- The first screen says what you sell, for whom, and what to do next.
- Prices, or at least where they start. Without one, many people leave and never ask.
- Proof: real photos, real reviews, an address that exists.
- One clear button. Not five.
- It opens fast on mobile data.
- It is easy to find who is behind it, and how you use people’s data.`
        },
        {
          title: 'Prepare this before you ask for a quote',
          text: 'It saves you weeks, and you get a more exact price.',
          checks: [
            'One sentence: what we sell, and to whom',
            'The one thing a visitor should do',
            'Three websites we like, and why',
            'Logo, colours and photos we are allowed to use',
            'A list of pages, or of products with prices',
            'Who decides, and the date we need it'
          ]
        },
        {
          title: 'Eight questions for any supplier',
          text: `Ask us these questions too.

1. Is the domain registered in my name?
2. Do I own the design and the code after I have paid?
3. What exactly is not included?
4. How many rounds of changes do I get?
5. What do I pay each year, starting from the second year?
6. Can I change texts and prices myself?
7. Who repairs it when something breaks, and how fast?
8. What do I get if I want to move to someone else?

Be careful when the answer is vague, or when nothing is in writing.`
        },
        {
          title: 'When to wait',
          text: `Do not build anything yet when you change your product every week, when nobody has bought it, or when the money would come from next month’s stock. Sell to the first customers through chat. What they ask becomes the text of your website later, and it will be better for it.`
        }
      ],
      offer: {
        title: 'Not sure which one fits?',
        text: 'Tell us what you sell and how people order now. We tell you what we would do, also when the answer is “not yet”.',
        cta: 'Ask on WhatsApp',
        message: 'Hi Vanaila, I read your guide about choosing a website or an online shop. We sell: '
      }
    },
    id: {
      seo: {
        title: 'Website atau Toko Online? Panduan untuk UMKM | Vanaila',
        description: 'Butuh landing page, website, atau toko online? Bandingkan, hitung biaya sebenarnya, dan lihat kapan Anda belum butuh semuanya. PDF gratis.'
      },
      title: 'Website atau toko online?',
      lead: 'Cara memilih yang dibutuhkan bisnis Anda sekarang, apa yang perlu disiapkan, dan apa yang harus ditanyakan sebelum membayar siapa pun.',
      reader: 'Untuk pemilik usaha yang berjualan lewat chat, Instagram, atau marketplace',
      sections: [
        {
          title: 'Mulai dari apa yang harus dilakukan pengunjung',
          text: `Kebanyakan orang mulai dari “kami butuh website”. Mundur satu langkah dulu: apa yang harus dilakukan pengunjung setelah tiba di sana?

- **Menghubungi Anda.** Anda menjual jasa, atau setiap pesanan berbeda. Anda butuh website yang menjelaskan dan meyakinkan.
- **Memesan dan membayar sendiri.** Anda menjual produk yang sama berulang kali. Anda butuh toko online.
- **Setuju dengan satu penawaran.** Anda punya satu acara, satu kelas, atau satu iklan. Anda cukup butuh satu halaman.

Kalau sulit memilih, lihat 20 penjualan terakhir. Apa yang dilakukan orang-orang itu tepat sebelum membeli?`
        },
        {
          title: 'Empat cara berjualan, berdampingan',
          table: {
            head: ['', 'Cocok kalau', 'Mulai kurang kalau'],
            rows: [
              ['Chat dan Instagram', 'Anda masih menguji ide, atau pesanan baru beberapa per hari', 'Orang mencari Anda di Google, atau Anda menjawab pertanyaan yang sama seharian'],
              ['Marketplace', 'Pembeli belum mengenal Anda', 'Orang yang sama kembali, dan Anda tetap membayar potongan di setiap pesanan'],
              ['Landing page atau website', 'Orang membandingkan Anda dengan yang lain sebelum menghubungi', 'Mereka mau langsung bayar, malam hari, tanpa chat'],
              ['Toko online sendiri', 'Produk Anda tetap dan pelanggan Anda kembali', 'Belum ada pengunjung, dan belum ada waktu untuk mendatangkannya']
            ]
          },
          after: 'Anda tidak harus memilih satu saja. Banyak usaha memakai marketplace untuk pembeli baru dan toko sendiri untuk orang yang sudah kenal.'
        },
        {
          title: 'Sudah siap punya toko sendiri?',
          text: 'Centang yang sudah benar hari ini.',
          checks: [
            'Harga kami tetap, atau mudah dihitung',
            'Kami tahu stok dan berat setiap produk',
            'Kami punya foto yang jelas untuk produk terlaris',
            'Sebagian pelanggan membeli lebih dari sekali',
            'Ada orang yang mengurus pesanan setiap hari kerja',
            'Kami tahu cara menangani retur dan pengembalian uang'
          ],
          after: `**Lima atau enam:** toko online bisa segera membantu Anda. **Tiga atau empat:** mulai kecil, dengan sepuluh produk terbaik. **Kurang dari itu:** mulai dari website dan WhatsApp, sambil melengkapi yang belum ada.`
        },
        {
          title: 'Biaya yang sebenarnya',
          text: `Harga pembuatan hanya bagian pertama. Minta semua angka ini sebelum membandingkan penawaran:

- **Pembuatan:** sekali. Di kami, website mulai ${id.site} dan toko online mulai ${id.shop}.
- **Domain dan hosting:** setiap tahun. Tanyakan juga harga tahun kedua, karena tahun pertama sering lebih murah.
- **Biaya pembayaran:** toko online membayar penyedia pembayaran di setiap transaksi.
- **Perawatan:** pembaruan, cadangan data, dan perubahan kecil. Harus ada yang mengerjakannya.
- **Waktu Anda sendiri:** teks, foto, harga, dan mengurus pesanan.

Lalu hitung yang Anda bayar sekarang. Ambil laporan marketplace bulan lalu: uang yang dibayar pembeli, dikurangi yang masuk ke rekening Anda. Selisih itu, ditambah jam yang habis untuk chat, adalah pembandingnya.`
        },
        {
          title: 'Yang dibutuhkan halaman yang baik',
          text: `Pengunjung memutuskan dengan cepat, biasanya di ponsel. Apa pun yang Anda buat, periksa ini:

- Layar pertama menjelaskan apa yang Anda jual, untuk siapa, dan langkah berikutnya.
- Ada harga, atau setidaknya harga mulai. Tanpa itu, banyak orang pergi tanpa bertanya.
- Ada bukti: foto asli, ulasan asli, alamat yang benar-benar ada.
- Satu tombol yang jelas. Bukan lima.
- Cepat terbuka dengan paket data.
- Mudah menemukan siapa pemiliknya, dan bagaimana data orang dipakai.`
        },
        {
          title: 'Siapkan ini sebelum minta penawaran',
          text: 'Ini menghemat berminggu-minggu, dan harga yang Anda terima lebih pasti.',
          checks: [
            'Satu kalimat: apa yang kami jual, dan kepada siapa',
            'Satu hal yang harus dilakukan pengunjung',
            'Tiga website yang kami suka, dan alasannya',
            'Logo, warna, dan foto yang boleh kami pakai',
            'Daftar halaman, atau daftar produk dengan harga',
            'Siapa yang memutuskan, dan kapan harus selesai'
          ]
        },
        {
          title: 'Delapan pertanyaan untuk semua penyedia jasa',
          text: `Tanyakan juga kepada kami.

1. Apakah domain didaftarkan atas nama saya?
2. Apakah desain dan kodenya menjadi milik saya setelah lunas?
3. Apa saja yang tidak termasuk?
4. Berapa kali saya boleh meminta revisi?
5. Berapa yang saya bayar setiap tahun, mulai tahun kedua?
6. Bisakah saya mengubah teks dan harga sendiri?
7. Siapa yang memperbaiki kalau rusak, dan seberapa cepat?
8. Apa yang saya terima kalau mau pindah ke orang lain?

Hati-hati kalau jawabannya kabur, atau kalau tidak ada yang tertulis.`
        },
        {
          title: 'Kapan sebaiknya menunggu',
          text: `Jangan membuat apa pun dulu kalau produk Anda masih berubah setiap minggu, kalau belum ada yang membeli, atau kalau uangnya diambil dari modal stok bulan depan. Jual ke pelanggan pertama lewat chat. Pertanyaan mereka nanti menjadi isi website Anda, dan hasilnya akan lebih baik.`
        }
      ],
      offer: {
        title: 'Masih ragu mana yang cocok?',
        text: 'Ceritakan apa yang Anda jual dan bagaimana orang memesan sekarang. Kami sampaikan apa yang akan kami lakukan, juga kalau jawabannya “belum perlu”.',
        cta: 'Tanya lewat WhatsApp',
        message: 'Halo Vanaila, saya sudah baca panduan memilih website atau toko online. Kami menjual: '
      }
    }
  })
};
