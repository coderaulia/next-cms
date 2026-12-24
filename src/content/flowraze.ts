import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const custom = servicePricesMillion['service-custom-business-tools'];

/** Splits an amount in millions into a short number and tells whether it is in billions. */
function short(million: number) {
  const billions = million >= 1000;
  const amount = billions ? million / 1000 : million;
  return { billions, amount: amount.toLocaleString('id-ID', { maximumFractionDigits: amount < 20 ? 1 : 0 }) };
}

// views follows the order of the pictures in FlowrazePageView.
export const flowrazeCopy = defineCopy({
  en: {
    seo: {
      title: 'Flowraze | CRM & Sales Platform for Indonesian Teams',
      description:
        'A CRM that keeps leads, deals, campaigns and follow-ups in one place, with WhatsApp on every lead. Coming soon for growing sales teams.'
    },
    tellMe: 'Tell me when it opens',
    tellMeMessage: 'Hi Vanaila, please tell me when Flowraze opens.',
    hero: {
      title: 'Always know who to call next.',
      accent: 'Leads stop going cold.',
      text: 'Flowraze keeps every lead, deal and follow-up in one place, so your sales team works from the same list.',
      price: 'Coming soon, free to try',
      alt: 'Flowraze deals board with stages from new to won and the value of each stage'
    },
    cost: {
      heading: 'What do forgotten leads cost you?',
      lead: 'Move the sliders to match a normal month. We start you on an example.',
      leads: 'Leads nobody followed up',
      leadsValue: (leads: number) => `${leads} a month`,
      buyers: 'Buyers out of every 10 you call',
      sale: 'Average sale',
      money: (million: number) => {
        // Same slider, dollar steps: one million on the Indonesian page is 100 dollars here.
        return `$${Math.round(million * 100).toLocaleString('en-US')}`;
      },
      missing: 'You could be missing',
      perMonth: 'a month.',
      missed: (sales: number) => {
        if (sales < 1) return 'That is less than one sale a month, but it adds up.';
        const rounded = Math.round(sales);
        return `That is about ${rounded} ${rounded === 1 ? 'sale' : 'sales'} you never got to make.`;
      }
    },
    tour: {
      heading: "Get Monday's answers in one look.",
      label: 'Choose a question',
      views: [
        {
          question: 'Who do we call today?',
          title: 'Your lead list',
          text: 'Filter by status, source or date. Then message anyone on WhatsApp straight from their row.',
          alt: 'Flowraze lead list with status, source and a WhatsApp button on every row'
        },
        {
          question: 'Which deals are close?',
          title: 'Your deals board',
          text: 'Every deal sits under its stage with its value and closing date. Drag it along when it moves.',
          alt: 'Flowraze deals board with columns from new to won and the total value of each column'
        },
        {
          question: 'Where do deals get stuck?',
          title: 'Your sales funnel',
          text: 'See how many deals move on from each stage, and which stage they never leave.',
          alt: 'Flowraze analytics showing how many deals pass from one sales stage to the next'
        }
      ]
    },
    inside: {
      heading: 'The rest of the sales job is in there too.',
      lead: 'Your team stops keeping its own private spreadsheets.',
      items: [
        { name: 'Follow-ups', text: 'Calls, notes and tasks stay on the lead, so a colleague can take over.' },
        { name: 'Campaigns', text: 'See which marketing brought the leads, and which of them became deals.' },
        { name: 'Team results', text: 'Leads assigned, deals won and revenue closed for each person.' },
        { name: 'Targets', text: 'Set the revenue goal and watch how far along you are.' },
        { name: 'Your data', text: 'Export it as CSV or PDF, or connect other software through the API.' }
      ]
    },
    fits: {
      heading: 'Flowraze fits if',
      points: [
        'leads arrive from more than one place',
        'two or more people sell for you',
        'you follow up on WhatsApp',
        "your forecast lives in someone's head"
      ]
    },
    custom: {
      heading: 'Go custom if',
      points: ['your sales process follows its own rules', 'you need it joined to your stock or orders', 'you want to own the code'],
      price: `Custom business tools start at ${priceInMillions.en(custom)}, with a fixed quote before work starts.`,
      cta: 'Ask for a custom quote',
      message: 'Hi Vanaila, I need a custom sales tool. Our process is: '
    },
    start: {
      heading: 'Starting will take three steps.',
      price: 'Coming soon',
      steps: [
        { title: 'Open your account', text: 'Sign up and invite your sales team.' },
        { title: 'Bring your leads', text: 'Import the list you already have, or type in the first few.' },
        { title: 'Move the first deal', text: 'Name the stages the way you do, then drag deals across the board.' }
      ]
    },
    faq: {
      heading: 'Fair questions.',
      lead: 'Is yours missing? A founder replies within 24\u00a0business\u00a0hours.',
      cta: 'Ask on WhatsApp',
      message: 'Hi Vanaila, I have a question about Flowraze.',
      items: [
        { ask: 'When does Flowraze open?', answer: "Soon. Message us on WhatsApp and we'll tell you when you can sign up." },
        {
          ask: 'What will it cost?',
          answer: "Trying it will be free. Tell us on WhatsApp how big your sales team is and we'll tell you what it costs from there."
        },
        { ask: 'Can I use our own sales stages?', answer: 'Yes. You can set up your own pipelines and name every stage.' },
        { ask: 'Can I take my data with me?', answer: 'Yes. Leads and deals export to CSV and PDF.' },
        {
          ask: 'Does it work with our other software?',
          answer:
            "Flowraze has an API and webhooks, so your developer can connect it. If you don't have a developer, ask us for a quote."
        }
      ]
    },
    closing: { title: 'Who should you call next?', note: 'Flowraze is coming soon.' }
  },
  id: {
    seo: {
      title: 'Flowraze | CRM untuk Tim Penjualan Indonesia',
      description:
        'CRM yang menyimpan calon pembeli, deal, kampanye, dan tindak lanjut di satu tempat, dengan WhatsApp di setiap kontak. Segera hadir.'
    },
    tellMe: 'Kabari saya saat dibuka',
    tellMeMessage: 'Halo Vanaila, tolong kabari saya saat Flowraze dibuka.',
    hero: {
      title: 'Selalu tahu siapa yang harus dihubungi berikutnya.',
      accent: 'Calon pembeli tak lagi terlupakan.',
      text: 'Flowraze menyimpan semua calon pembeli, deal, dan tindak lanjut di satu tempat, jadi tim penjualan Anda bekerja dari daftar yang sama.',
      price: 'Segera hadir, gratis dicoba',
      alt: 'Papan deal Flowraze dengan tahap dari baru sampai menang dan nilai tiap tahap'
    },
    cost: {
      heading: 'Berapa kerugian dari calon pembeli yang terlupakan?',
      lead: 'Geser angkanya sesuai bulan yang biasa. Kami mulai dengan sebuah contoh.',
      leads: 'Calon pembeli yang tidak ditindaklanjuti',
      leadsValue: (leads) => `${leads} per bulan`,
      buyers: 'Yang membeli dari setiap 10 yang dihubungi',
      sale: 'Rata-rata nilai penjualan',
      money: (million) => {
        const { amount, billions } = short(million);
        return `Rp${amount} ${billions ? 'miliar' : 'juta'}`;
      },
      missing: 'Anda mungkin kehilangan',
      perMonth: 'per bulan.',
      missed: (sales) =>
        sales < 1
          ? 'Kurang dari satu penjualan sebulan, tetapi lama-lama menumpuk.'
          : `Itu sekitar ${Math.round(sales)} penjualan yang tidak pernah terjadi.`
    },
    tour: {
      heading: 'Jawaban untuk rapat Senin, sekali lihat.',
      label: 'Pilih pertanyaan',
      views: [
        {
          question: 'Siapa yang dihubungi hari ini?',
          title: 'Daftar calon pembeli',
          text: 'Saring menurut status, sumber, atau tanggal. Lalu kirim WhatsApp langsung dari barisnya.',
          alt: 'Daftar calon pembeli Flowraze dengan status, sumber, dan tombol WhatsApp di setiap baris'
        },
        {
          question: 'Deal mana yang hampir jadi?',
          title: 'Papan deal',
          text: 'Setiap deal ada di tahapnya, lengkap dengan nilai dan tanggal penutupan. Geser saat ada kemajuan.',
          alt: 'Papan deal Flowraze dengan kolom dari baru sampai menang dan total nilai tiap kolom'
        },
        {
          question: 'Di mana deal sering macet?',
          title: 'Corong penjualan',
          text: 'Lihat berapa deal yang lanjut dari setiap tahap, dan di tahap mana mereka berhenti.',
          alt: 'Analitik Flowraze yang menunjukkan berapa deal lanjut dari satu tahap ke tahap berikutnya'
        }
      ]
    },
    inside: {
      heading: 'Pekerjaan penjualan lainnya juga ada di sini.',
      lead: 'Tim Anda tidak perlu lagi menyimpan spreadsheet masing-masing.',
      items: [
        { name: 'Tindak lanjut', text: 'Telepon, catatan, dan tugas tersimpan di setiap calon pembeli, jadi rekan kerja bisa melanjutkan.' },
        { name: 'Kampanye', text: 'Lihat promosi mana yang mendatangkan calon pembeli, dan mana yang menjadi deal.' },
        { name: 'Hasil tim', text: 'Calon pembeli yang ditangani, deal yang menang, dan pendapatan tiap orang.' },
        { name: 'Target', text: 'Tetapkan target pendapatan dan pantau sejauh mana pencapaiannya.' },
        { name: 'Data Anda', text: 'Ekspor sebagai CSV atau PDF, atau hubungkan software lain lewat API.' }
      ]
    },
    fits: {
      heading: 'Flowraze cocok kalau',
      points: [
        'calon pembeli datang dari lebih dari satu tempat',
        'ada dua orang atau lebih yang berjualan',
        'Anda menindaklanjuti lewat WhatsApp',
        'perkiraan penjualan hanya ada di kepala seseorang'
      ]
    },
    custom: {
      heading: 'Pilih aplikasi khusus kalau',
      points: [
        'proses penjualan Anda punya aturan sendiri',
        'perlu terhubung ke stok atau pesanan',
        'Anda ingin memiliki kodenya'
      ],
      price: `Aplikasi khusus mulai ${priceInMillions.id(custom)}, dengan harga pasti sebelum pekerjaan dimulai.`,
      cta: 'Minta penawaran khusus',
      message: 'Halo Vanaila, saya butuh aplikasi penjualan khusus. Proses kami: '
    },
    start: {
      heading: 'Nanti, mulainya cukup tiga langkah.',
      price: 'Segera hadir',
      steps: [
        { title: 'Buka akun', text: 'Daftar dan undang tim penjualan Anda.' },
        { title: 'Masukkan calon pembeli', text: 'Impor daftar yang sudah ada, atau ketik beberapa yang pertama.' },
        { title: 'Geser deal pertama', text: 'Beri nama tahapnya sesuai kebiasaan Anda, lalu geser deal di papan.' }
      ]
    },
    faq: {
      heading: 'Pertanyaan yang wajar.',
      lead: 'Pertanyaan Anda belum ada? Pendiri kami membalas dalam 24\u00a0jam\u00a0kerja.',
      cta: 'Tanya lewat WhatsApp',
      message: 'Halo Vanaila, saya punya pertanyaan tentang Flowraze.',
      items: [
        { ask: 'Kapan Flowraze dibuka?', answer: 'Segera. Kirim pesan lewat WhatsApp, dan kami kabari saat Anda sudah bisa mendaftar.' },
        {
          ask: 'Berapa biayanya nanti?',
          answer: 'Mencobanya gratis. Beri tahu kami lewat WhatsApp seberapa besar tim penjualan Anda, dan kami sampaikan biaya selanjutnya.'
        },
        { ask: 'Bisakah memakai tahap penjualan kami sendiri?', answer: 'Bisa. Anda dapat membuat pipeline sendiri dan menamai setiap tahapnya.' },
        { ask: 'Bisakah data kami dibawa keluar?', answer: 'Bisa. Calon pembeli dan deal bisa diekspor ke CSV dan PDF.' },
        {
          ask: 'Bisakah terhubung ke software kami yang lain?',
          answer:
            'Flowraze punya API dan webhook, jadi developer Anda bisa menghubungkannya. Kalau tidak punya developer, minta penawaran dari kami.'
        }
      ]
    },
    closing: { title: 'Siapa yang harus Anda hubungi berikutnya?', note: 'Flowraze segera hadir.' }
  }
});
