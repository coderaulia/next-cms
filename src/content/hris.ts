import { priceInMillions, productPrices } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const en = priceInMillions.en(productPrices.hrisLifetimeMillion);
const id = priceInMillions.id(productPrices.hrisLifetimeMillion);

// jobs follows the order of the pictures in ProductHrisPageView.
// comingSoon is in development: move an item to `included` when it ships.
export const hrisCopy = defineCopy({
  en: {
    seo: {
      title: 'Vanaila HRIS | KPI, Reviews and HR Letters in One Record',
      description:
        'Human Resource Information System for Indonesian teams: KPIs, skill assessments, probation and HR letters in one record. From IDR 5 million, lifetime.'
    },
    bookDemo: 'Book an HRIS demo',
    demoMessage: 'Hi Vanaila, we run HR in spreadsheets. I want an HRIS demo.',
    hero: {
      title: 'Retire the HR spreadsheet.',
      text: 'Vanaila HRIS keeps targets, reviews, probation and HR letters in one employee record.',
      price: `From ${en}, lifetime, on premise`,
      alt: 'An employment contract being prepared in Vanaila HRIS'
    },
    jobsHeading: 'Which job eats your month?',
    jobs: [
      {
        title: 'Set targets nobody argues about',
        text: 'Give each position its KPIs and adjust one person’s target for one month. If a manager changes a number, HR approves it first.',
        alt: 'KPI targets listed by position in Vanaila HRIS'
      },
      {
        title: 'Score skills with proof',
        text: 'Pick a position and its skills load. Rate each one from 1 to 10 and write down the example behind the score.',
        alt: 'Skill scoring for a backend engineer in Vanaila HRIS'
      },
      {
        title: 'Write a contract from live data',
        text: 'Choose PKWTT, PKWT, SK or another letter. Name, signer and date come from the employee record, and it exports as an A4 PDF.',
        alt: 'Employment contract preview in Vanaila HRIS'
      }
    ],
    probation: {
      heading: 'Would they pass probation?',
      lead: 'You set the pass mark. HRIS drafts each review from the KPI scores, so HR checks a decision instead of hunting for last month’s numbers.',
      note: (mark: number) => `Example with a pass mark of ${mark}. Move the score to see what HR gets.`,
      score: 'Final probation score',
      mark: (mark: number) => `Pass mark ${mark}`,
      passTitle: 'Pass mark reached',
      failTitle: 'Below the pass mark',
      pass: 'The draft review can be decided as a pass. HR adds context and signs.',
      fail: 'The review can’t be decided as a pass. HR can extend probation and start an improvement plan from the same screen.',
      alt: 'Probation reviews and improvement plans in Vanaila HRIS'
    },
    rolesHeading: 'Everyone sees their part. No more.',
    rolesLead: 'Each person signs in from a browser with their own role, and changes are kept on record.',
    roles: [
      { name: 'HR', text: 'Keeps the KPI library, approves changes, runs probation reviews and prepares letters.' },
      { name: 'Managers', text: 'Set targets, score their team and record results each month.' },
      { name: 'Employees', text: 'See their own targets and scores, assess themselves and download their letters.' },
      { name: 'Super admin', text: 'Decides who gets access, which modules are on and what needs approval.' }
    ],
    priceLines: [`From ${en}.`, 'Lifetime.'],
    priceLead: 'On premise, so it runs on your own server and your employee data stays with you.',
    included: [
      'KPI targets by position',
      'Monthly KPI records',
      'Skill assessments',
      'HR letters and contracts',
      'Probation and improvement plans',
      'Division reports, with Excel and PDF export',
      'Employee directory'
    ],
    soonHeading: 'Coming soon',
    comingSoon: ['Payroll', 'Attendance', 'Leave requests'],
    request: {
      heading: 'Get your price',
      size: 'How many employees do you have?',
      sizes: ['1 to 10', '11 to 50', 'More than 50'],
      focus: 'What do you want to fix first?',
      focuses: [
        { label: 'KPIs', phrase: 'our KPIs' },
        { label: 'Reviews', phrase: 'our reviews' },
        { label: 'Probation', phrase: 'how we handle probation' },
        { label: 'Letters', phrase: 'our HR letters' }
      ],
      message: (size: string, focus: string) =>
        `Hi Vanaila, we have ${size.toLowerCase()} employees and want to fix ${focus} first. What would HRIS cost, and can we see a demo?`,
      send: 'Send this on WhatsApp'
    },
    faqHeading: 'Before you ask for a demo.',
    faq: [
      {
        question: 'Do we have to start with every module?',
        answer: 'No. Start with one, such as KPIs, and switch on the rest later. They all use the same employee record.'
      },
      {
        question: 'Does it handle payroll, attendance and leave?',
        answer: 'Not yet. We are building all three now and they are coming soon. Tell us which one you need first.'
      },
      {
        question: 'Can we use our own letter templates?',
        answer: 'Yes. Edit a template once and every new letter follows it. Indonesian templates for PKWTT, PKWT and SK are included.'
      },
      { question: 'Can we bring our employee list with us?', answer: 'Yes. The employee directory has import and export.' },
      {
        question: 'Our HR process is unusual. Can you change it?',
        answer: 'Yes. We can build a custom module on the same employee record, with a fixed quote before work starts.'
      }
    ],
    ai: {
      heading: 'Want AI in your HR work?',
      text: 'We can add it on request, for example to draft the summary of an assessment. It is not part of the standard HRIS. HR checks every draft, and you decide where the data goes.',
      link: 'See AI for business'
    },
    closing: {
      title: 'Show us your spreadsheet.',
      text: 'We’ll show you the same work in HRIS.',
      note: 'A founder replies within 24 business hours.'
    }
  },
  id: {
    seo: {
      title: 'Vanaila HRIS | KPI, Penilaian, dan Surat HR di Satu Data',
      description: `Aplikasi HRIS untuk perusahaan Indonesia: KPI, penilaian keahlian, masa percobaan, dan surat HR di satu data karyawan. Mulai ${id}, sekali bayar.`
    },
    bookDemo: 'Jadwalkan demo HRIS',
    demoMessage: 'Halo Vanaila, HR kami masih pakai spreadsheet. Saya mau demo HRIS.',
    hero: {
      title: 'Pensiunkan spreadsheet HR.',
      text: 'Vanaila HRIS menyimpan target, penilaian, masa percobaan, dan surat HR di satu data karyawan.',
      price: `Mulai ${id}, sekali bayar, on premise`,
      alt: 'Kontrak kerja yang sedang disiapkan di Vanaila HRIS'
    },
    jobsHeading: 'Pekerjaan mana yang menyita bulan Anda?',
    jobs: [
      {
        title: 'Tetapkan target tanpa perdebatan',
        text: 'Beri setiap jabatan KPI-nya, dan sesuaikan target satu orang untuk satu bulan. Kalau manajer mengubah angka, HR menyetujuinya dulu.',
        alt: 'Target KPI per jabatan di Vanaila HRIS'
      },
      {
        title: 'Nilai keahlian dengan bukti',
        text: 'Pilih jabatan, dan daftar keahliannya langsung muncul. Beri nilai 1 sampai 10, lalu tulis contoh yang mendasarinya.',
        alt: 'Penilaian keahlian seorang backend engineer di Vanaila HRIS'
      },
      {
        title: 'Buat kontrak dari data karyawan',
        text: 'Pilih PKWTT, PKWT, SK, atau surat lain. Nama, penanda tangan, dan tanggal diambil dari data karyawan, lalu hasilnya diekspor sebagai PDF A4.',
        alt: 'Pratinjau kontrak kerja di Vanaila HRIS'
      }
    ],
    probation: {
      heading: 'Apakah mereka lulus masa percobaan?',
      lead: 'Anda menentukan nilai lulusnya. HRIS menyusun draf evaluasi dari skor KPI, jadi HR tinggal memeriksa keputusan, bukan mencari angka bulan lalu.',
      note: (mark) => `Contoh dengan nilai lulus ${mark}. Geser skornya untuk melihat apa yang diterima HR.`,
      score: 'Skor akhir masa percobaan',
      mark: (mark) => `Nilai lulus ${mark}`,
      passTitle: 'Nilai lulus tercapai',
      failTitle: 'Di bawah nilai lulus',
      pass: 'Draf evaluasi bisa diputuskan lulus. HR menambahkan catatan dan menandatanganinya.',
      fail: 'Evaluasi tidak bisa diputuskan lulus. HR bisa memperpanjang masa percobaan dan memulai rencana perbaikan dari layar yang sama.',
      alt: 'Evaluasi masa percobaan dan rencana perbaikan di Vanaila HRIS'
    },
    rolesHeading: 'Semua orang melihat bagiannya. Tidak lebih.',
    rolesLead: 'Setiap orang masuk dari browser dengan perannya sendiri, dan setiap perubahan tercatat.',
    roles: [
      { name: 'HR', text: 'Mengelola pustaka KPI, menyetujui perubahan, menjalankan evaluasi masa percobaan, dan menyiapkan surat.' },
      { name: 'Manajer', text: 'Menetapkan target, menilai tim, dan mencatat hasil setiap bulan.' },
      { name: 'Karyawan', text: 'Melihat target dan skornya sendiri, menilai diri sendiri, dan mengunduh suratnya.' },
      { name: 'Super admin', text: 'Menentukan siapa yang punya akses, modul mana yang aktif, dan apa yang perlu persetujuan.' }
    ],
    priceLines: [`Mulai ${id}.`, 'Sekali bayar.'],
    priceLead: 'On premise, jadi berjalan di server Anda sendiri dan data karyawan tetap di tangan Anda.',
    included: [
      'Target KPI per jabatan',
      'Catatan KPI bulanan',
      'Penilaian keahlian',
      'Surat HR dan kontrak',
      'Masa percobaan dan rencana perbaikan',
      'Laporan divisi, bisa diekspor ke Excel dan PDF',
      'Direktori karyawan'
    ],
    soonHeading: 'Segera hadir',
    comingSoon: ['Penggajian', 'Absensi', 'Pengajuan cuti'],
    request: {
      heading: 'Cari tahu harganya',
      size: 'Berapa jumlah karyawan Anda?',
      sizes: ['1 sampai 10', '11 sampai 50', 'Lebih dari 50'],
      focus: 'Apa yang ingin dibenahi dulu?',
      focuses: [
        { label: 'KPI', phrase: 'KPI kami' },
        { label: 'Penilaian', phrase: 'penilaian karyawan' },
        { label: 'Masa percobaan', phrase: 'evaluasi masa percobaan' },
        { label: 'Surat', phrase: 'surat HR kami' }
      ],
      message: (size, focus) =>
        `Halo Vanaila, kami punya ${size.toLowerCase()} karyawan dan ingin membenahi ${focus} dulu. Berapa biaya HRIS, dan bisakah kami melihat demonya?`,
      send: 'Kirim lewat WhatsApp'
    },
    faqHeading: 'Sebelum Anda minta demo.',
    faq: [
      {
        question: 'Apakah harus mulai dengan semua modul?',
        answer: 'Tidak. Mulai dari satu, misalnya KPI, lalu aktifkan yang lain nanti. Semuanya memakai data karyawan yang sama.'
      },
      {
        question: 'Apakah bisa mengurus gaji, absensi, dan cuti?',
        answer: 'Belum. Ketiganya sedang kami bangun dan segera hadir. Beri tahu kami mana yang paling Anda butuhkan.'
      },
      {
        question: 'Bisakah memakai template surat kami sendiri?',
        answer: 'Bisa. Ubah templatenya sekali, dan semua surat baru mengikutinya. Template PKWTT, PKWT, dan SK sudah tersedia.'
      },
      { question: 'Bisakah daftar karyawan kami dipindahkan?', answer: 'Bisa. Direktori karyawan punya fitur impor dan ekspor.' },
      {
        question: 'Proses HR kami tidak biasa. Bisa disesuaikan?',
        answer: 'Bisa. Kami dapat membuat modul khusus di atas data karyawan yang sama, dengan harga pasti sebelum pekerjaan dimulai.'
      }
    ],
    ai: {
      heading: 'Mau AI di pekerjaan HR Anda?',
      text: 'Bisa kami tambahkan sesuai permintaan, misalnya untuk menulis draf ringkasan penilaian. Fitur ini bukan bagian dari HRIS standar. HR memeriksa setiap draf, dan Anda menentukan data dikirim ke mana.',
      link: 'Lihat AI untuk bisnis'
    },
    closing: {
      title: 'Tunjukkan spreadsheet Anda.',
      text: 'Kami tunjukkan pekerjaan yang sama di HRIS.',
      note: 'Pendiri kami membalas dalam 24 jam kerja.'
    }
  }
});
