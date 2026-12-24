import { priceInMillions, productPrices } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const en = priceInMillions.en(productPrices.psikotestMonthlyMillion);
const id = priceInMillions.id(productPrices.psikotestMonthlyMillion);

// tests follows the order in PsikotestPageView. `short` is the test's name inside a sentence.
export const psikotestCopy = defineCopy({
  en: {
    seo: {
      title: 'Psikotest | Psychometric Hiring & Talent Assessment',
      description:
        `Send DISC, IQ and Kraepelin tests in one link, score them automatically and see every candidate on one ATS hiring board. From ${en} a month.`
    },
    price: `From ${en} a month`,
    try: 'Try Psikotest',
    hero: {
      title: 'Test every candidate with one link.',
      accent: 'Start with your next opening.',
      text: 'Psikotest sends the tests, scores the answers and puts every candidate on one hiring board.',
      alt: 'Psikotest screen for creating a first assessment, with test types on the left and setup steps on the right'
    },
    picker: {
      heading: 'What do you need to know about them?',
      lead: "Tick the questions you ask yourself after every interview. We'll put the matching tests in one link.",
      label: 'What you want to know',
      yourLink: 'Your test link',
      minutes: (minutes: number) => `about ${minutes} min`,
      tests: [
        { question: 'How do they work with others?', name: 'DISC personality', note: '', short: '' },
        { question: 'How well do they solve problems?', name: 'Cognitive test', note: '', short: '' },
        { question: 'Do they stay accurate under pressure?', name: 'Kraepelin', note: 'timed', short: 'Kraepelin' },
        { question: 'What is their character like?', name: 'Big 5 personality', note: '', short: '' },
        { question: 'I want a deeper personality profile', name: '16PF personality', note: '', short: '' },
        { question: 'I have my own questions', name: 'Your own test', note: 'from a CSV file', short: 'your own test' }
      ],
      summary: (count: number, minutes: number, untimed: string[]) =>
        `${count} ${count === 1 ? 'test' : 'tests'}${minutes ? `, about ${minutes} minutes${untimed.length ? ` plus ${untimed.join(' and ')}` : ''}` : ''}.`,
      sitting: (count: number) => `The candidate does ${count === 1 ? 'it' : count === 2 ? 'both' : 'them all'} in one sitting.`,
      empty: 'Tick at least one question and the matching test appears here.',
      cta: 'Set this up in Psikotest',
      library:
        'There are 21 ready-made tests: 5 on personality, 2 on thinking skills, 11 on workplace and safety culture, and 3 on wellbeing. Your own questionnaire can go in as a CSV file.'
    },
    demo: {
      heading: 'Take a test yourself first.',
      text: 'Sit where your candidate sits. The public demo tests are free and need no account.',
      cta: 'Take a free demo test',
      alt: 'Psikotest start screen listing DISC at about 15 minutes, Big 5 at about 12 and IQ at about 25'
    },
    candidate: {
      heading: 'Nothing for candidates to install.',
      text: 'They open your link on a phone or laptop, agree to the terms and start.',
      points: ['No app and no account', 'English or Indonesian, their choice', 'One page at a time, with copying blocked'],
      alt: 'The consent screen a candidate reads before the test starts'
    },
    board: {
      heading: "Everyone you're hiring, on one board.",
      lead: 'Drag people from one stage to the next. Their scores travel with them, so nobody has to dig through email before a decision.',
      stages: [
        { name: 'Applied', text: 'Every new candidate starts here.' },
        { name: 'Screened', text: 'Tag the people worth testing.' },
        { name: 'Tested', text: 'Scores fill in by themselves.' },
        { name: 'Review', text: 'Read the results with your team.' },
        { name: 'Interview', text: 'Meet your shortlist.' },
        { name: 'Offered', text: 'Tell them the good news.' }
      ]
    },
    report: {
      heading: "A report with a psychologist's signature.",
      text: 'Scores are automatic. A licensed psychologist can then review them, write the interpretation and sign the PDF inside Psikotest.'
    },
    brand: {
      heading: "Your company's name on all of it.",
      text: 'Put your logo on the reports, or run the whole test portal under your own brand and web address.',
      cta: 'See the white-label version'
    },
    cost: {
      from: 'From',
      amount: en,
      per: 'a month',
      lead: 'Sign up online and set up your first test today. No sales call needed. Billed in rupiah: IDR 99,000 a month.',
      steps: [
        { title: 'Create your workspace', text: 'Sign up and add your company profile.' },
        { title: 'Choose the tests', text: 'Pick from the library or upload your own.' },
        { title: 'Check the setup', text: 'Set the time limits and read the consent text.' },
        { title: 'Share the link', text: 'Send it directly, by email or as a QR code.' }
      ]
    },
    faq: {
      heading: 'Before you sign up.',
      lead: 'Wondering about something else? A founder replies within 24\u00a0business\u00a0hours.',
      cta: 'Ask on WhatsApp',
      message: 'Hi Vanaila, I have a question about Psikotest.',
      items: [
        {
          ask: 'Can I hire on the score alone?',
          answer:
            "We don't recommend it. Use the score next to the interview and the CV, and ask a licensed psychologist to interpret the results when the decision matters."
        },
        {
          ask: 'Can we use our own test?',
          answer: 'Yes. Upload the questions as a CSV file and Psikotest handles the sending and the scoring.'
        },
        {
          ask: 'Can a candidate copy the questions?',
          answer:
            'Psikotest makes it harder. Questions appear one page at a time, copying is blocked, and timed tests stop when the time is up.'
        },
        {
          ask: 'Is it useful after hiring?',
          answer:
            'Yes. The library covers workplace culture, safety and wellbeing. You can also run live team quizzes with a room code and a leaderboard.'
        }
      ]
    },
    ai: {
      heading: 'Want AI for the interview notes too?',
      text: 'We can build it next to Psikotest on request: it turns interview notes into a summary in your own format. It is not part of Psikotest, it never picks a candidate, and it does not replace a psychologist.',
      link: 'See AI for business'
    },
    closing: 'Your next hire is one link away.'
  },
  id: {
    seo: {
      title: 'Psikotest Online untuk Rekrutmen dan Asesmen Karyawan | Vanaila',
      description: `Kirim tes DISC, IQ, dan Kraepelin lewat satu link, skornya otomatis, dan semua kandidat tampil di satu papan rekrutmen. Mulai ${id} per bulan.`
    },
    price: `Mulai ${id} per bulan`,
    try: 'Coba Psikotest',
    hero: {
      title: 'Tes semua kandidat lewat satu link.',
      accent: 'Mulai dari lowongan berikutnya.',
      text: 'Psikotest mengirim tesnya, menghitung skornya, dan menampilkan semua kandidat di satu papan rekrutmen.',
      alt: 'Layar Psikotest untuk membuat asesmen pertama, dengan jenis tes di kiri dan langkah pengaturan di kanan'
    },
    picker: {
      heading: 'Apa yang ingin Anda ketahui tentang mereka?',
      lead: 'Centang pertanyaan yang selalu muncul setelah wawancara. Kami kumpulkan tes yang cocok dalam satu link.',
      label: 'Yang ingin Anda ketahui',
      yourLink: 'Link tes Anda',
      minutes: (minutes) => `sekitar ${minutes} menit`,
      tests: [
        { question: 'Bagaimana cara mereka bekerja sama?', name: 'Kepribadian DISC', note: '', short: '' },
        { question: 'Seberapa baik mereka memecahkan masalah?', name: 'Tes kognitif', note: '', short: '' },
        { question: 'Apakah tetap teliti di bawah tekanan?', name: 'Kraepelin', note: 'dibatasi waktu', short: 'Kraepelin' },
        { question: 'Seperti apa karakter mereka?', name: 'Kepribadian Big 5', note: '', short: '' },
        { question: 'Saya butuh profil kepribadian yang lebih dalam', name: 'Kepribadian 16PF', note: '', short: '' },
        { question: 'Saya punya pertanyaan sendiri', name: 'Tes Anda sendiri', note: 'dari file CSV', short: 'tes Anda sendiri' }
      ],
      summary: (count, minutes, untimed) =>
        `${count} tes${minutes ? `, sekitar ${minutes} menit${untimed.length ? ` ditambah ${untimed.join(' dan ')}` : ''}` : ''}.`,
      sitting: (count) =>
        `Kandidat mengerjakan${count === 1 ? 'nya' : count === 2 ? ' keduanya' : ' semuanya'} dalam satu sesi.`,
      empty: 'Centang minimal satu pertanyaan, dan tes yang cocok muncul di sini.',
      cta: 'Siapkan di Psikotest',
      library:
        'Ada 21 tes siap pakai: 5 tentang kepribadian, 2 tentang kemampuan berpikir, 11 tentang budaya kerja dan keselamatan, dan 3 tentang kesejahteraan. Kuesioner Anda sendiri bisa masuk lewat file CSV.'
    },
    demo: {
      heading: 'Coba dulu tesnya sendiri.',
      text: 'Rasakan apa yang dirasakan kandidat Anda. Tes demo publiknya gratis dan tidak perlu akun.',
      cta: 'Coba tes demo gratis',
      alt: 'Layar awal Psikotest dengan DISC sekitar 15 menit, Big 5 sekitar 12 menit, dan IQ sekitar 25 menit'
    },
    candidate: {
      heading: 'Kandidat tidak perlu memasang apa pun.',
      text: 'Mereka membuka link Anda di HP atau laptop, menyetujui ketentuannya, lalu mulai.',
      points: ['Tanpa aplikasi dan tanpa akun', 'Bahasa Inggris atau Indonesia, bebas pilih', 'Satu halaman setiap kali, dan soal tidak bisa disalin'],
      alt: 'Layar persetujuan yang dibaca kandidat sebelum tes dimulai'
    },
    board: {
      heading: 'Semua kandidat Anda di satu papan.',
      lead: 'Geser kandidat dari satu tahap ke tahap berikutnya. Skornya ikut berpindah, jadi tidak perlu membongkar email sebelum mengambil keputusan.',
      stages: [
        { name: 'Melamar', text: 'Semua kandidat baru mulai di sini.' },
        { name: 'Disaring', text: 'Tandai yang layak dites.' },
        { name: 'Dites', text: 'Skor terisi dengan sendirinya.' },
        { name: 'Ditinjau', text: 'Baca hasilnya bersama tim.' },
        { name: 'Wawancara', text: 'Temui kandidat pilihan Anda.' },
        { name: 'Ditawari', text: 'Sampaikan kabar baiknya.' }
      ]
    },
    report: {
      heading: 'Laporan dengan tanda tangan psikolog.',
      text: 'Skor dihitung otomatis. Setelah itu, psikolog berlisensi bisa meninjaunya, menulis interpretasi, dan menandatangani PDF-nya langsung di Psikotest.'
    },
    brand: {
      heading: 'Nama perusahaan Anda di semuanya.',
      text: 'Pasang logo Anda di laporan, atau jalankan seluruh portal tes dengan merek dan alamat web Anda sendiri.',
      cta: 'Lihat versi white-label'
    },
    cost: {
      from: 'Mulai',
      amount: id,
      per: 'per bulan',
      lead: 'Daftar online dan siapkan tes pertama Anda hari ini. Tidak perlu telepon dengan sales.',
      steps: [
        { title: 'Buat ruang kerja', text: 'Daftar dan lengkapi profil perusahaan Anda.' },
        { title: 'Pilih tesnya', text: 'Ambil dari pustaka tes atau unggah milik Anda.' },
        { title: 'Periksa pengaturannya', text: 'Tentukan batas waktu dan baca teks persetujuannya.' },
        { title: 'Bagikan linknya', text: 'Kirim langsung, lewat email, atau sebagai kode QR.' }
      ]
    },
    faq: {
      heading: 'Sebelum Anda mendaftar.',
      lead: 'Ada pertanyaan lain? Pendiri kami membalas dalam 24\u00a0jam\u00a0kerja.',
      cta: 'Tanya lewat WhatsApp',
      message: 'Halo Vanaila, saya punya pertanyaan tentang Psikotest.',
      items: [
        {
          ask: 'Bolehkah merekrut hanya berdasarkan skor?',
          answer:
            'Kami tidak menyarankannya. Pakai skor bersama wawancara dan CV, dan minta psikolog berlisensi menafsirkan hasilnya untuk keputusan yang penting.'
        },
        {
          ask: 'Bisakah memakai tes kami sendiri?',
          answer: 'Bisa. Unggah pertanyaannya sebagai file CSV, lalu Psikotest mengurus pengiriman dan penilaiannya.'
        },
        {
          ask: 'Bisakah kandidat menyalin soalnya?',
          answer:
            'Psikotest membuatnya lebih sulit. Soal muncul satu halaman setiap kali, fungsi salin diblokir, dan tes berbatas waktu berhenti saat waktunya habis.'
        },
        {
          ask: 'Apakah masih berguna setelah rekrutmen?',
          answer:
            'Ya. Pustaka tesnya mencakup budaya kerja, keselamatan, dan kesejahteraan. Anda juga bisa mengadakan kuis tim langsung dengan kode ruangan dan papan peringkat.'
        }
      ]
    },
    ai: {
      heading: 'Mau AI untuk catatan wawancara juga?',
      text: 'Bisa kami buatkan di samping Psikotest sesuai permintaan: AI mengubah catatan wawancara menjadi ringkasan dengan format Anda. Fitur ini bukan bagian dari Psikotest, tidak memilih kandidat, dan tidak menggantikan psikolog.',
      link: 'Lihat AI untuk bisnis'
    },
    closing: 'Karyawan baru Anda tinggal satu link lagi.'
  }
});
