import { priceInMillions, productPrices } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const en = `IDR ${productPrices.lmsLifetimeMillion}\u00a0million`;
const id = priceInMillions.id(productPrices.lmsLifetimeMillion);

export const lmsCopy = defineCopy({
  en: {
    seo: {
      title: 'Vanaila LMS | Online Learning and Academy Platform',
      description:
        'Run online courses with video lessons, quizzes and certificates on your own learning platform. Live at briliamind.asia, from IDR 5 million, lifetime.'
    },
    seeLive: 'See the LMS live',
    hero: {
      title: 'Teach it once. Train everyone.',
      text: 'Vanaila LMS puts your courses, quizzes and certificates on one learning site that you own.',
      price: `From ${en}, lifetime, on premise`,
      alt: 'Briliamind, a live learning site running on Vanaila LMS'
    },
    learnersHeading: 'Your learners do the rest themselves.',
    learnerSteps: [
      { title: 'Find a course', text: 'They search or filter by topic on their phone, tablet or laptop.' },
      { title: 'Watch the lessons', text: 'They learn at their own pace and continue where they stopped.' },
      { title: 'Take the quiz', text: 'You find out what they understood, without marking papers.' },
      { title: 'Get the certificate', text: 'Certificates go out automatically, so nobody has to ask for one.' }
    ],
    plan: {
      heading: 'Plan your first course now.',
      lead: 'Four quick answers. Your plan becomes a WhatsApp message, so we know exactly what to quote.',
      topic: 'What will you teach?',
      topicExample: 'Customer service basics',
      placeholder: 'For example: food safety',
      audience: 'Who will learn?',
      audiences: [
        { label: 'My own team', message: 'my own team', plan: 'your own team' },
        { label: 'Students', message: 'students', plan: 'students' },
        { label: 'The public', message: 'the public', plan: 'the public' }
      ],
      lessons: 'How many lessons?',
      ending: 'How does it end?',
      quiz: 'Quiz',
      certificate: 'Certificate',
      yourCourse: 'Your course',
      lesson: (number: number) => `Lesson ${number}`,
      lessonCount: (lessons: number) => `${lessons} ${lessons === 1 ? 'lesson' : 'lessons'}`,
      extras: (quiz: boolean, certificate: boolean) => {
        const list = [quiz && 'a quiz', certificate && 'a certificate'].filter(Boolean).join(' and ');
        return list ? `, with ${list}` : '';
      },
      summary: (count: string, audience: string, extras: string) => `${count} for ${audience}${extras}.`,
      message: (name: string, audience: string, count: string, extras: string) =>
        `Hi Vanaila, I want to teach ${name ? `"${name}"` : 'a course'} to ${audience}: ${count}${extras}. What would the LMS cost?`,
      send: 'Send my plan on WhatsApp'
    },
    manage: {
      heading: 'Two buttons run each course.',
      alt: 'Course cards for instructors, each with a Learners button and a Curriculum button',
      items: [
        { title: 'Learners', text: 'See who enrolled and how far each person got, lesson by lesson. You’ll know where people stop.' },
        { title: 'Curriculum', text: 'Add chapters, write lesson notes and drop in your YouTube videos. There is no code to write.' }
      ]
    },
    priceLines: [`From ${en}.`, 'Lifetime.'],
    priceLead: 'On premise, so the learning site runs on your own server with your courses and learner records.',
    quote: 'Get an LMS quote',
    quoteMessage: 'Hi Vanaila, I want a quote for the LMS.',
    faq: [
      {
        question: 'Can I try it before I talk to you?',
        answer: 'Yes. Open briliamind.asia, search for a course and look around. It is the live LMS, not a video.'
      },
      {
        question: 'Do I need my videos ready?',
        answer: 'No. You can build the course outline first and add the videos when they are done.'
      },
      {
        question: 'Can it do something extra for us?',
        answer: 'Tell us what you need. Extra features get a fixed quote before any work starts.'
      }
    ],
    ai: {
      heading: 'Want AI to help build courses?',
      text: 'We can add it on request, for example to turn your SOP into a lesson outline and quiz questions. It is not part of the standard LMS, and you check every draft before learners see it.',
      link: 'See AI for business'
    },
    closing: {
      title: 'Go on, take a look inside.',
      ask: 'Ask a founder on WhatsApp',
      message: 'Hi Vanaila, I have a question about the LMS.'
    }
  },
  id: {
    seo: {
      title: 'Vanaila LMS | Platform Kursus dan Pelatihan Online',
      description: `Jalankan kursus online dengan video, kuis, dan sertifikat di platform belajar milik Anda sendiri. Sudah berjalan di briliamind.asia, mulai ${id}, sekali bayar.`
    },
    seeLive: 'Lihat LMS-nya',
    hero: {
      title: 'Ajar sekali. Semua terlatih.',
      text: 'Vanaila LMS menyatukan kursus, kuis, dan sertifikat di satu situs belajar milik Anda.',
      price: `Mulai ${id}, sekali bayar, on premise`,
      alt: 'Briliamind, situs belajar yang berjalan dengan Vanaila LMS'
    },
    learnersHeading: 'Selebihnya dikerjakan peserta sendiri.',
    learnerSteps: [
      { title: 'Cari kursus', text: 'Mereka mencari atau menyaring topik di HP, tablet, atau laptop.' },
      { title: 'Tonton pelajarannya', text: 'Mereka belajar sesuai kecepatan sendiri dan melanjutkan dari titik terakhir.' },
      { title: 'Kerjakan kuis', text: 'Anda tahu apa yang mereka pahami, tanpa memeriksa kertas ujian.' },
      { title: 'Terima sertifikat', text: 'Sertifikat terkirim otomatis, jadi tidak ada yang perlu memintanya.' }
    ],
    plan: {
      heading: 'Rancang kursus pertama Anda sekarang.',
      lead: 'Cukup empat jawaban singkat. Rancangannya menjadi pesan WhatsApp, jadi kami tahu persis apa yang perlu dihitung.',
      topic: 'Apa yang akan Anda ajarkan?',
      topicExample: 'Dasar layanan pelanggan',
      placeholder: 'Misalnya: keamanan pangan',
      audience: 'Siapa yang belajar?',
      audiences: [
        { label: 'Tim saya sendiri', message: 'tim saya sendiri', plan: 'tim Anda sendiri' },
        { label: 'Siswa', message: 'siswa', plan: 'siswa' },
        { label: 'Umum', message: 'umum', plan: 'umum' }
      ],
      lessons: 'Berapa pelajaran?',
      ending: 'Diakhiri dengan apa?',
      quiz: 'Kuis',
      certificate: 'Sertifikat',
      yourCourse: 'Kursus Anda',
      lesson: (number) => `Pelajaran ${number}`,
      lessonCount: (lessons) => `${lessons} pelajaran`,
      extras: (quiz, certificate) => {
        const list = [quiz && 'kuis', certificate && 'sertifikat'].filter(Boolean).join(' dan ');
        return list ? `, dengan ${list}` : '';
      },
      summary: (count, audience, extras) => `${count} untuk ${audience}${extras}.`,
      message: (name, audience, count, extras) =>
        `Halo Vanaila, saya ingin membuat kursus${name ? ` "${name}"` : ''} untuk ${audience}: ${count}${extras}. Berapa biaya LMS-nya?`,
      send: 'Kirim rancangan ini'
    },
    manage: {
      heading: 'Dua tombol untuk mengelola setiap kursus.',
      alt: 'Kartu kursus untuk pengajar, masing-masing dengan tombol Learners dan Curriculum',
      items: [
        { title: 'Peserta', text: 'Lihat siapa yang mendaftar dan sejauh mana kemajuannya, per pelajaran. Anda tahu di mana orang berhenti.' },
        { title: 'Kurikulum', text: 'Tambahkan bab, tulis catatan pelajaran, dan masukkan video YouTube Anda. Tanpa menulis kode.' }
      ]
    },
    priceLines: [`Mulai ${id}.`, 'Sekali bayar.'],
    priceLead: 'On premise, jadi situs belajarnya berjalan di server Anda sendiri, lengkap dengan kursus dan data peserta.',
    quote: 'Minta penawaran LMS',
    quoteMessage: 'Halo Vanaila, saya mau penawaran untuk LMS.',
    faq: [
      {
        question: 'Bisakah dicoba sebelum menghubungi Anda?',
        answer: 'Bisa. Buka briliamind.asia, cari kursus, dan lihat-lihat. Itu LMS yang sungguhan berjalan, bukan video.'
      },
      {
        question: 'Apakah videonya harus sudah siap?',
        answer: 'Tidak. Anda bisa menyusun kerangka kursusnya dulu, lalu menambahkan video setelah selesai.'
      },
      {
        question: 'Bisakah ditambah fitur khusus?',
        answer: 'Ceritakan kebutuhan Anda. Fitur tambahan mendapat harga pasti sebelum pekerjaan dimulai.'
      }
    ],
    ai: {
      heading: 'Mau AI membantu menyusun kursus?',
      text: 'Bisa kami tambahkan sesuai permintaan, misalnya untuk mengubah SOP menjadi kerangka pelajaran dan soal kuis. Fitur ini bukan bagian dari LMS standar, dan Anda memeriksa drafnya sebelum dilihat peserta.',
      link: 'Lihat AI untuk bisnis'
    },
    closing: {
      title: 'Silakan, lihat-lihat dulu isinya.',
      ask: 'Tanya pendiri kami lewat WhatsApp',
      message: 'Halo Vanaila, saya punya pertanyaan tentang LMS.'
    }
  }
});
