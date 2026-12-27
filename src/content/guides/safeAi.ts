import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

import type { Guide, GuideCopy } from './types';

const ai = 'service-ai-for-business';
const priceEn = priceInMillions.en(servicePricesMillion[ai], ai);
const priceId = priceInMillions.id(servicePricesMillion[ai]);

// The law is quoted from the texts of UU 27/2022 (articles 4, 46 and 51) and PP 33/2026 (article 14, in force on 16 January 2027).
export const safeAi: Guide = {
  slug: 'using-ai-safely',
  tone: 'plum',
  published: '2026-12-27',
  updated: '2026-12-27',
  services: [ai],
  copy: defineCopy<GuideCopy>({
    en: {
      seo: {
        title: 'Using AI Safely in a Small Business: a Practical Guide | Vanaila',
        description: 'Which tasks to give to AI, what never to paste into it, what Indonesian data law asks, and a one-page rule for your team. With checklists. Free PDF.'
      },
      title: 'Using AI safely in a small business',
      lead: 'Which task to start with, what never to type into it, and the one page of rules your team needs.',
      reader: 'For owners whose team already uses AI, with or without telling them',
      sections: [
        {
          title: 'Your team may already be using it',
          text: `AI writes a reply, sums up a meeting or sorts a list in seconds, and anyone can open it on a phone. If you have no rules, people make their own.

Do not begin with a ban. Ask your team one question without judging: “What do you use AI for, and what do you paste into it?” The answers tell you where it helps, and where it may already have gone wrong.`
        },
        {
          title: 'Choose the first task well',
          text: 'A good first task is boring, frequent and easy to check.',
          table: {
            head: ['Good to start with', 'Only with a careful check', 'Leave to people'],
            rows: [
              ['First drafts of replies', 'Quotes and prices', 'Hiring or firing someone'],
              ['Summaries of your own notes', 'Texts about health, law or money', 'Promises to a customer'],
              ['Sorting messages by subject', 'Translations of contracts', 'Refusing a complaint or a claim'],
              ['Ideas for posts and titles', 'Analysis of sales numbers', 'Anything you cannot check']
            ]
          },
          after: 'A simple rule: the more a mistake would hurt someone, the more a person has to decide.'
        },
        {
          title: 'AI sounds sure, also when it is wrong',
          text: `AI predicts words that fit. It does not know whether they are true. It can invent a price, a law or a source, in perfect sentences.

So every result needs someone who:

- knows enough about the subject to see a mistake;
- checks names, numbers, dates and sources against the original;
- is responsible for what is sent, in their own name.

“The AI wrote it” is not an answer that a customer accepts.`
        },
        {
          title: 'What never goes into a public AI tool',
          checks: [
            'Passwords, keys and login codes',
            'Identity numbers, copies of ID cards, bank details',
            'Health, children’s or biometric data',
            'Lists of customers or staff',
            'Contracts and documents that are confidential',
            'Prices, plans or code that a competitor may not see'
          ],
          text: 'Tick each line after you have told your team.',
          after: 'Do you need help with a text that has names in it? Replace them first: “Customer A” works just as well as the real name.'
        },
        {
          title: 'What Indonesian law asks of you',
          text: `The Personal Data Protection Law (UU 27/2022) also covers small businesses that use customer data for their work. In short:

- **You stay responsible.** When a supplier such as an AI company processes data on your instructions, that still falls under your responsibility (article 51).
- **Some data needs extra care:** health, biometric, genetic and criminal data, data of children, and personal finances (article 4).
- **A leak has a deadline.** You tell the people concerned and the authority in writing, within 3 × 24 hours (article 46).
- **Agreements with suppliers.** From 16 January 2027, PP 33/2026 lists what has to be in your agreement with a company that processes data for you (article 14).

This is a summary to help you ask the right questions. It is not legal advice.`
        },
        {
          title: 'Seven questions before you choose a tool',
          text: `1. Is what we type used to train the model? Can we turn that off?
2. How long is it kept, and can we delete it?
3. In which country is it stored?
4. Is the account in the name of the business, or of one employee?
5. Who in our team can see each other’s conversations?
6. Can we set a monthly limit for the costs?
7. Can we take our data with us if we stop?

The answers often differ between the free version and the business version of the same tool. Look them up in the current terms, because they change.`
        },
        {
          title: 'A page of rules for your team',
          text: `Copy this, change it, and discuss it for fifteen minutes.

- We use only these tools: [names], with the account of the business.
- We never enter personal data, passwords or confidential documents.
- AI makes drafts. A person reads, corrects and approves everything that leaves the company.
- We check every number, name and source.
- We do not let AI decide about people.
- We tell customers when they are talking to a machine.
- Did something go wrong? Tell [name] the same day. Nobody is punished for reporting it.`
        },
        {
          title: 'Try it for 30 days',
          text: 'Start with one task and one small team.',
          checks: [
            'Before: write down how long the task takes, and how often it goes wrong',
            'Collect 20 to 30 real examples, without personal data',
            'Week 1: compare the drafts of AI with your own work',
            'Weeks 2 and 3: use it for real, with a check of every result',
            'Week 4: measure the time and the mistakes again',
            'Decide: continue, improve or stop'
          ],
          after: `Count the time for checking too. If checking takes as long as doing it yourself, choose another task. Stopping is also a good result: it cost you 30 days and not a year.

When a task works and you want it inside your own systems, with approval steps and a cost limit, that is what we build. It starts from ${priceEn}.`
        }
      ],
      offer: {
        title: 'Which task would you give away first?',
        text: 'Tell us what your team repeats every day. We tell you whether AI is a good fit, and how to keep the data safe.',
        cta: 'Ask on WhatsApp',
        message: 'Hi Vanaila, I read your guide about using AI safely. The task we repeat every day: '
      }
    },
    id: {
      seo: {
        title: 'Memakai AI dengan Aman di Bisnis Kecil: Panduan | Vanaila',
        description: 'Tugas mana yang cocok untuk AI, apa yang tidak boleh dimasukkan, apa kata UU PDP, dan satu halaman aturan untuk tim. Dengan daftar periksa. PDF gratis.'
      },
      title: 'Memakai AI dengan aman di bisnis kecil',
      lead: 'Tugas mana yang dimulai lebih dulu, apa yang tidak boleh diketik ke dalamnya, dan satu halaman aturan yang dibutuhkan tim Anda.',
      reader: 'Untuk pemilik usaha yang timnya sudah memakai AI, dengan atau tanpa memberi tahu',
      sections: [
        {
          title: 'Tim Anda mungkin sudah memakainya',
          text: `AI menulis balasan, merangkum rapat, atau memilah daftar dalam hitungan detik, dan siapa pun bisa membukanya di ponsel. Kalau Anda tidak punya aturan, orang membuat aturannya sendiri.

Jangan mulai dari larangan. Ajukan satu pertanyaan kepada tim tanpa menghakimi: “Kalian memakai AI untuk apa, dan apa yang kalian tempel ke dalamnya?” Jawabannya menunjukkan di mana AI membantu, dan di mana mungkin sudah ada yang salah.`
        },
        {
          title: 'Pilih tugas pertama dengan baik',
          text: 'Tugas pertama yang baik itu membosankan, sering dilakukan, dan mudah diperiksa.',
          table: {
            head: ['Cocok untuk mulai', 'Harus diperiksa teliti', 'Serahkan ke manusia'],
            rows: [
              ['Draf pertama untuk balasan', 'Penawaran dan harga', 'Menerima atau memberhentikan orang'],
              ['Ringkasan catatan Anda sendiri', 'Teks tentang kesehatan, hukum, atau uang', 'Janji kepada pelanggan'],
              ['Memilah pesan menurut topik', 'Terjemahan kontrak', 'Menolak keluhan atau klaim'],
              ['Ide untuk konten dan judul', 'Analisis angka penjualan', 'Apa pun yang tidak bisa Anda periksa']
            ]
          },
          after: 'Aturan sederhana: makin besar kerugian orang kalau salah, makin harus manusia yang memutuskan.'
        },
        {
          title: 'AI terdengar yakin, juga saat salah',
          text: `AI menebak kata yang cocok. AI tidak tahu apakah itu benar. AI bisa mengarang harga, pasal, atau sumber, dengan kalimat yang rapi.

Jadi setiap hasil butuh seseorang yang:

- cukup paham topiknya untuk melihat kesalahan;
- mencocokkan nama, angka, tanggal, dan sumber dengan aslinya;
- bertanggung jawab atas yang dikirim, dengan namanya sendiri.

“Itu tulisan AI” bukan jawaban yang diterima pelanggan.`
        },
        {
          title: 'Yang tidak boleh masuk ke AI umum',
          text: 'Centang setiap baris setelah Anda menyampaikannya kepada tim.',
          checks: [
            'Kata sandi, kunci akses, dan kode OTP',
            'NIK, foto KTP, data rekening',
            'Data kesehatan, data anak, atau data biometrik',
            'Daftar pelanggan atau karyawan',
            'Kontrak dan dokumen yang bersifat rahasia',
            'Harga, rencana, atau kode yang tidak boleh dilihat pesaing'
          ],
          after: 'Butuh bantuan untuk teks yang memuat nama? Ganti dulu: “Pelanggan A” sama bergunanya dengan nama asli.'
        },
        {
          title: 'Apa yang diminta hukum Indonesia',
          text: `Undang-Undang Pelindungan Data Pribadi (UU 27/2022) juga berlaku untuk usaha kecil yang memakai data pelanggan dalam pekerjaannya. Singkatnya:

- **Anda tetap bertanggung jawab.** Kalau pihak lain, misalnya perusahaan AI, memproses data atas perintah Anda, itu tetap termasuk tanggung jawab Anda (Pasal 51).
- **Sebagian data butuh perhatian lebih:** data kesehatan, biometrik, genetika, catatan kejahatan, data anak, dan data keuangan pribadi (Pasal 4).
- **Kebocoran ada batas waktunya.** Anda memberi tahu orang yang bersangkutan dan lembaga yang berwenang secara tertulis, paling lambat 3 × 24 jam (Pasal 46).
- **Perjanjian dengan penyedia.** Mulai 16 Januari 2027, PP 33/2026 mengatur apa saja yang harus ada di perjanjian dengan perusahaan yang memproses data untuk Anda (Pasal 14).

Ini ringkasan supaya Anda bisa menanyakan hal yang tepat. Ini bukan nasihat hukum.`
        },
        {
          title: 'Tujuh pertanyaan sebelum memilih alat',
          text: `1. Apakah yang kami ketik dipakai untuk melatih model? Bisa dimatikan?
2. Berapa lama disimpan, dan bisakah kami menghapusnya?
3. Di negara mana data disimpan?
4. Akunnya atas nama usaha, atau atas nama satu karyawan?
5. Siapa di tim kami yang bisa melihat percakapan orang lain?
6. Bisakah kami menetapkan batas biaya per bulan?
7. Bisakah kami membawa data kami kalau berhenti?

Jawabannya sering berbeda antara versi gratis dan versi bisnis dari alat yang sama. Periksa di ketentuan terbaru, karena isinya berubah.`
        },
        {
          title: 'Satu halaman aturan untuk tim',
          text: `Salin ini, sesuaikan, dan bahas selama lima belas menit.

- Kami hanya memakai alat ini: [nama], dengan akun milik usaha.
- Kami tidak memasukkan data pribadi, kata sandi, atau dokumen rahasia.
- AI membuat draf. Manusia membaca, memperbaiki, dan menyetujui semua yang keluar dari perusahaan.
- Kami memeriksa setiap angka, nama, dan sumber.
- Kami tidak membiarkan AI memutuskan tentang orang.
- Kami memberi tahu pelanggan kalau mereka sedang berbicara dengan mesin.
- Ada yang salah? Laporkan ke [nama] hari itu juga. Tidak ada yang dihukum karena melapor.`
        },
        {
          title: 'Coba selama 30 hari',
          text: 'Mulai dengan satu tugas dan satu tim kecil.',
          checks: [
            'Sebelum mulai: catat berapa lama tugas itu, dan seberapa sering salah',
            'Kumpulkan 20 sampai 30 contoh asli, tanpa data pribadi',
            'Minggu 1: bandingkan draf AI dengan pekerjaan Anda sendiri',
            'Minggu 2 dan 3: pakai sungguhan, dan periksa setiap hasil',
            'Minggu 4: ukur lagi waktu dan kesalahannya',
            'Putuskan: lanjut, perbaiki, atau berhenti'
          ],
          after: `Hitung juga waktu untuk memeriksa. Kalau memeriksa sama lamanya dengan mengerjakan sendiri, pilih tugas lain. Berhenti juga hasil yang baik: Anda hanya kehilangan 30 hari, bukan setahun.

Kalau satu tugas sudah berjalan dan Anda mau memasukkannya ke sistem sendiri, dengan tahap persetujuan dan batas biaya, itulah yang kami buat. Mulai ${priceId}.`
        }
      ],
      offer: {
        title: 'Tugas mana yang mau Anda serahkan dulu?',
        text: 'Ceritakan apa yang diulang tim Anda setiap hari. Kami sampaikan apakah AI cocok, dan bagaimana datanya tetap aman.',
        cta: 'Tanya lewat WhatsApp',
        message: 'Halo Vanaila, saya sudah baca panduan memakai AI dengan aman. Tugas yang kami ulang setiap hari: '
      }
    }
  })
};
