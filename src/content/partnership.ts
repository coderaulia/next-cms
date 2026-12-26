import { priceInMillions, productPrices, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const prices = (write: (amount: number) => string) => ({
  website: write(servicePricesMillion['service-website-development']),
  shop: write(servicePricesMillion['service-secure-online-shops']),
  tool: write(servicePricesMillion['service-custom-business-tools']),
  ai: write(servicePricesMillion['service-ai-for-business']),
  video: write(servicePricesMillion['service-marketing-videos']),
  app: write(servicePricesMillion['service-mobile-business-app']),
  psikotest: write(productPrices.psikotestMonthlyMillion),
  hris: write(productPrices.hrisLifetimeMillion),
  lms: write(productPrices.lmsLifetimeMillion)
});
const en = prices(priceInMillions.en);
const id = prices(priceInMillions.id);

const share = '30% of the net project profit';
const shareId = '30% dari laba bersih proyek';

type Row = [name: string, price: string];
type Block = { id: string; heading: string; body: string };

/** On the English page, texts from the CMS win where a field exists (sections with the same id). On the Indonesian page these win. */
export const partnershipCopy = defineCopy({
  en: {
    title: 'Know a business that needs software?',
    lead: `Introduce them to us. We quote it and build it, and you earn ${share}.`,
    otherWays: 'See the other two ways to partner',
    intro: {
      heading: 'Write the introduction',
      who: 'Who is it for?',
      whoExample: "Business or owner's name",
      what: 'What do they need?',
      needs: [
        { label: 'A business website', phrase: 'They need a business website.' },
        { label: 'An online shop', phrase: 'They need an online shop.' },
        { label: 'A custom business tool', phrase: 'They need a custom business tool.' },
        { label: 'A mobile app', phrase: 'They need a mobile app.' },
        { label: 'HR, hiring or training software', phrase: 'They need HR, hiring or training software.' },
        { label: 'Not sure yet', phrase: 'They are not sure yet what they need.' }
      ],
      refer: "Hi Vanaila, I'd like to refer a client.",
      message: (client: string, phrase: string) =>
        `Hi Vanaila, I'd like to refer a client${client ? `: ${client}` : ''}. ${phrase} Can we talk?`,
      send: 'Send it on WhatsApp'
    },
    waysHeading: 'Three ways to work with us.',
    you: 'You',
    we: 'We',
    get: 'You get',
    // In the order of the tones in PartnershipPageView.
    ways: [
      {
        id: 'program-1',
        heading: 'Refer a client',
        body: 'For consultants, agencies and anyone people ask for advice.',
        you: 'Introduce a business with a real project.',
        we: 'Talk to them, quote it and build it.',
        get: `${share}.`,
        cta: 'Refer a client',
        message: "Hi Vanaila, I'd like to refer a client."
      },
      {
        id: 'program-2',
        heading: 'We build, your name on it',
        body: 'For agencies with more work than developers.',
        you: 'Sell the project under your own brand.',
        we: 'Join your workflow and do the technical work.',
        get: 'Mobile apps and cloud work to add to your offer.',
        cta: 'Ask about white label',
        message: "Hi Vanaila, we're an agency and want to ask about white-label work."
      },
      {
        id: 'program-3',
        heading: 'Put your product in our projects',
        body: 'For software, cloud and managed service companies.',
        you: 'Show us what your product does.',
        we: 'Connect it to client projects where it fits.',
        get: 'Businesses using your product.',
        cta: 'Show us your product',
        message: "Hi Vanaila, I'd like to show you our product for your client projects."
      }
    ],
    prices: {
      heading: 'Prices you can pass on.',
      lead: 'Your client will ask what it costs. Now you can answer before the first meeting.',
      lists: [
        {
          heading: 'Built for them',
          rows: [
            ['Business website', `from ${en.website}`],
            ['Online shop', `from ${en.shop}`],
            ['Custom business tool', `from ${en.tool}`],
            ['AI for business', `from ${en.ai}`],
            ['Marketing video', `from ${en.video}`],
            ['Mobile app', `from ${en.app}`]
          ] as Row[]
        },
        {
          heading: 'Our products',
          rows: [
            ['Psikotest', `from ${en.psikotest} a month`],
            ['Vanaila HRIS', `from ${en.hris}`],
            ['Vanaila LMS', `from ${en.lms}`],
            ['Flowraze', 'coming soon']
          ] as Row[]
        }
      ],
      note: 'Custom work gets a fixed quote before it starts, and the client owns the code. HRIS and LMS are lifetime licences, installed on premise.'
    },
    stepsHeading: 'What happens after you introduce someone.',
    steps: [
      { heading: 'You send the message', body: 'Tell us who they are and what they need.' },
      { heading: 'A founder replies', body: 'Within 24 business hours, to talk through the project.' },
      { heading: 'Your client gets a quote', body: 'The price is fixed before any work starts.' },
      { heading: 'We build, you earn', body: `Your share is ${share}.` }
    ],
    perksHeading: 'What you can ask of us',
    perks: [
      { id: 'perk-1', heading: 'Free cloud advice', body: "Talk to us when a client's cloud setup gets complicated." },
      { id: 'perk-2', heading: 'A direct line', body: 'Reach our senior people when something breaks.' },
      { id: 'perk-3', heading: 'Shared promotion', body: 'Your work shown in our case studies and joint campaigns.' }
    ] as Block[],
    standardsHeading: 'What we ask of you',
    standards: [
      { id: 'standard-1', heading: 'Good work', body: 'Care about the quality your client ends up with.' },
      { id: 'standard-2', heading: 'Straight talk', body: 'Say it early when a plan or a date changes.' },
      { id: 'standard-3', heading: 'Kept dates', body: 'Hit the milestones we agree on together.' }
    ] as Block[],
    // The bar is where the title breaks.
    closing: { title: 'Who should|we meet first?', cta: 'Introduce a client', note: 'A founder replies within 24 business hours.' }
  },
  id: {
    title: 'Kenal bisnis yang butuh software?',
    lead: `Kenalkan ke kami. Kami hitung harganya dan kami kerjakan, dan Anda menerima ${shareId}.`,
    otherWays: 'Lihat dua cara bermitra lainnya',
    intro: {
      heading: 'Tulis perkenalannya',
      who: 'Untuk siapa?',
      whoExample: 'Nama usaha atau pemiliknya',
      what: 'Apa yang mereka butuhkan?',
      needs: [
        { label: 'Website bisnis', phrase: 'Mereka butuh website bisnis.' },
        { label: 'Toko online', phrase: 'Mereka butuh toko online.' },
        { label: 'Aplikasi internal', phrase: 'Mereka butuh aplikasi internal.' },
        { label: 'Aplikasi mobile', phrase: 'Mereka butuh aplikasi mobile.' },
        { label: 'Software HR, rekrutmen, atau pelatihan', phrase: 'Mereka butuh software HR, rekrutmen, atau pelatihan.' },
        { label: 'Belum yakin', phrase: 'Mereka belum yakin butuh apa.' }
      ],
      refer: 'Halo Vanaila, saya ingin mengenalkan calon klien.',
      message: (client, phrase) =>
        `Halo Vanaila, saya ingin mengenalkan calon klien${client ? `: ${client}` : ''}. ${phrase} Bisa kita bicarakan?`,
      send: 'Kirim lewat WhatsApp'
    },
    waysHeading: 'Tiga cara bekerja sama dengan kami.',
    you: 'Anda',
    we: 'Kami',
    get: 'Yang Anda dapat',
    ways: [
      {
        id: 'program-1',
        heading: 'Kenalkan klien',
        body: 'Untuk konsultan, agensi, dan siapa pun yang sering dimintai saran.',
        you: 'Mengenalkan bisnis yang benar-benar punya proyek.',
        we: 'Berbicara dengan mereka, menghitung harganya, dan mengerjakannya.',
        get: `${shareId}.`,
        cta: 'Kenalkan klien',
        message: 'Halo Vanaila, saya ingin mengenalkan calon klien.'
      },
      {
        id: 'program-2',
        heading: 'Kami yang buat, nama Anda yang tampil',
        body: 'Untuk agensi yang pekerjaannya lebih banyak daripada developernya.',
        you: 'Menjual proyek dengan merek Anda sendiri.',
        we: 'Mengikuti alur kerja Anda dan mengerjakan sisi teknisnya.',
        get: 'Aplikasi mobile dan pekerjaan cloud untuk melengkapi layanan Anda.',
        cta: 'Tanya soal white label',
        message: 'Halo Vanaila, kami agensi dan ingin bertanya soal kerja sama white label.'
      },
      {
        id: 'program-3',
        heading: 'Pakai produk Anda di proyek kami',
        body: 'Untuk perusahaan software, cloud, dan managed service.',
        you: 'Menunjukkan kegunaan produk Anda.',
        we: 'Menghubungkannya ke proyek klien yang cocok.',
        get: 'Bisnis yang memakai produk Anda.',
        cta: 'Tunjukkan produk Anda',
        message: 'Halo Vanaila, saya ingin menunjukkan produk kami untuk proyek klien Anda.'
      }
    ],
    prices: {
      heading: 'Harga yang bisa Anda sampaikan.',
      lead: 'Klien Anda pasti menanyakan biayanya. Sekarang Anda bisa menjawab sebelum pertemuan pertama.',
      lists: [
        {
          heading: 'Dibuat untuk mereka',
          rows: [
            ['Website bisnis', `mulai ${id.website}`],
            ['Toko online', `mulai ${id.shop}`],
            ['Aplikasi internal', `mulai ${id.tool}`],
            ['AI untuk bisnis', `mulai ${id.ai}`],
            ['Video marketing', `mulai ${id.video}`],
            ['Aplikasi mobile', `mulai ${id.app}`]
          ]
        },
        {
          heading: 'Produk kami',
          rows: [
            ['Psikotest', `mulai ${id.psikotest} per bulan`],
            ['Vanaila HRIS', `mulai ${id.hris}`],
            ['Vanaila LMS', `mulai ${id.lms}`],
            ['Flowraze', 'segera hadir']
          ]
        }
      ],
      note: 'Pekerjaan khusus mendapat harga pasti sebelum dimulai, dan kodenya milik klien. HRIS dan LMS adalah lisensi sekali bayar, dipasang di server klien (on premise).'
    },
    stepsHeading: 'Yang terjadi setelah Anda mengenalkan seseorang.',
    steps: [
      { heading: 'Anda mengirim pesan', body: 'Ceritakan siapa mereka dan apa yang mereka butuhkan.' },
      { heading: 'Pendiri kami membalas', body: 'Dalam 24 jam kerja, untuk membahas proyeknya.' },
      { heading: 'Klien Anda menerima harga', body: 'Harganya pasti sebelum pekerjaan dimulai.' },
      { heading: 'Kami kerjakan, Anda dapat bagian', body: `Bagian Anda ${shareId}.` }
    ],
    perksHeading: 'Yang bisa Anda minta dari kami',
    perks: [
      { id: 'perk-1', heading: 'Konsultasi cloud gratis', body: 'Hubungi kami saat urusan cloud klien Anda mulai rumit.' },
      { id: 'perk-2', heading: 'Jalur langsung', body: 'Hubungi orang senior kami saat ada yang bermasalah.' },
      { id: 'perk-3', heading: 'Promosi bersama', body: 'Pekerjaan Anda tampil di studi kasus dan kampanye bersama kami.' }
    ],
    standardsHeading: 'Yang kami minta dari Anda',
    standards: [
      { id: 'standard-1', heading: 'Kerja yang baik', body: 'Peduli pada mutu yang diterima klien Anda.' },
      { id: 'standard-2', heading: 'Bicara terus terang', body: 'Sampaikan sejak awal kalau rencana atau tanggalnya berubah.' },
      { id: 'standard-3', heading: 'Tepat waktu', body: 'Penuhi tahapan yang kita sepakati bersama.' }
    ],
    closing: { title: 'Siapa yang perlu|kami temui dulu?', cta: 'Kenalkan klien', note: 'Pendiri kami membalas dalam 24 jam kerja.' }
  }
});

/** The search title and description of the Indonesian page; the English ones are in the CMS. */
export const partnershipSeoId = {
  title: 'Program Kemitraan: Referral dan White Label | Vanaila',
  description:
    'Kenalkan klien ke Vanaila, jual hasil kerja kami dengan merek Anda sendiri, atau pakai produk Anda di proyek klien kami.'
};
