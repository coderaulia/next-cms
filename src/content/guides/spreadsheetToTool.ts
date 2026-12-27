import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

import type { Guide, GuideCopy } from './types';

const tool = 'service-custom-business-tools';
const priceEn = priceInMillions.en(servicePricesMillion[tool], tool);
const priceId = priceInMillions.id(servicePricesMillion[tool]);

export const spreadsheetToTool: Guide = {
  slug: 'from-spreadsheet-to-business-tool',
  tone: 'coral',
  published: '2026-12-27',
  updated: '2026-12-27',
  services: [tool],
  copy: defineCopy<GuideCopy>({
    en: {
      seo: {
        title: 'From Spreadsheet to Business Tool: When and How | Vanaila',
        description: 'Signs that your spreadsheet is costing you money, how to count it, and how to move to a business tool without losing data. With checklists. Free PDF.'
      },
      title: 'From spreadsheet to business tool',
      lead: 'How to see when a spreadsheet is no longer enough, what to build first, and how to switch without losing a day of work.',
      reader: 'For owners and managers of teams that run on shared files',
      sections: [
        {
          title: 'A spreadsheet is a good start',
          text: `It costs little, everyone knows it, and you can change it in a minute. While one or two people use it, and a mistake is easy to repair, keep it.

The trouble comes slowly. A second file appears, then a third. Someone sorts one column and not the others. The numbers in the report no longer match, and the person who made the formulas has left.`
        },
        {
          title: 'Is yours still enough?',
          text: 'Tick what happened in the last month.',
          checks: [
            'We typed the same information in two places',
            'Two people had different versions of the same file',
            'We asked in chat: “which file is the latest?”',
            'Someone changed or deleted something, and nobody knows who',
            'People can see data that they should not see',
            'A report took more than an hour to put together',
            'Work stopped because one person was away'
          ],
          after: '**None or one:** stay with your spreadsheet. **Two or three:** first try the free repairs below. **Four or more:** start counting what it costs you.'
        },
        {
          title: 'First try the free repairs',
          text: `Often you can win another year without buying anything:

- Keep one file, in one place, and delete the copies.
- Give each kind of information its own sheet: customers, orders, products.
- Give each order and customer a number that never changes.
- Use fixed choices for status and category, so nobody types “done”, “Done” and “finished”.
- Lock the columns with formulas.
- Decide who may change what, and turn off open links.

You need this order anyway when you move to a tool, so the work is never wasted.`
        },
        {
          title: 'Count what it costs',
          text: `Choose the one job that annoys people most. Then multiply:

**people × minutes a day × working days ÷ 60 = hours a month**

An example: 5 people who each lose 30 minutes a day, on 22 working days, lose 55 hours a month. That is more than a full working week.

Multiply the hours by what an hour of work costs you. Add the mistakes you had to repair last month: a wrong delivery, an invoice that was forgotten. Now you have a number to compare a price with. If it is small, wait.`
        },
        {
          title: 'Buy it or have it built?',
          table: {
            head: ['', 'Ready-made software', 'Your own tool'],
            rows: [
              ['Best for', 'Work that is the same everywhere: bookkeeping, payroll, email', 'Work that you do in your own way, and that sets you apart'],
              ['Start', 'Within days', 'Weeks, because it has to be built and tested'],
              ['Cost', 'A fee, often for each user, every month', 'A larger amount once, then hosting and care'],
              ['Changes', 'You adapt to the software', 'The software adapts to you'],
              ['Risk', 'The price or the features change', 'You depend on good documentation and a maker who answers']
            ]
          },
          after: 'Look at ready-made software first. If you would use it for only a small part, or still need a spreadsheet next to it, your own tool starts to make sense.'
        },
        {
          title: 'Build the smallest useful thing first',
          text: `The most common mistake is to build everything at once. Choose one process from start to end, such as “from order to delivery”, and leave the rest.

Write it on one page:

1. What starts the work?
2. Who does what, in which order?
3. What has to be decided, and by whom?
4. What goes wrong most often?
5. How do you know that it is finished?

Let the people who do the work every day check that page. They know the exceptions, and the exceptions decide whether a tool gets used.`
        },
        {
          title: 'Switch without losing data',
          text: 'Moving is the riskiest day. Plan it.',
          checks: [
            'Clean the old data: no doubles, no empty rows, one way of writing dates',
            'Move a copy first, and compare the totals with the old file',
            'Let two or three people work with it for a week',
            'Check what each role can see and change',
            'Choose a quiet day for the switch',
            'Make the old file read-only, and keep it',
            'Know how to go back if it fails',
            'Test that a backup can really be restored'
          ]
        },
        {
          title: 'What to agree on in writing',
          text: `- What the first version does, and what it does not do.
- Who owns the code and the data. It should be you.
- What happens to personal data of your customers and staff, and who can reach it.
- How changes are priced after the start.
- Who repairs mistakes, and for how long that is free.
- What you pay each month for hosting and care.

With us, a tool for one process starts from ${priceEn}. You see the full price before we begin, and the code is yours.`
        }
      ],
      offer: {
        title: 'Which job would you like to be rid of?',
        text: 'Describe the process in two or three sentences. We tell you whether a tool is worth it, or a better spreadsheet will do.',
        cta: 'Describe it on WhatsApp',
        message: 'Hi Vanaila, I read your guide about moving from spreadsheets to a tool. The job that takes us too much time: '
      }
    },
    id: {
      seo: {
        title: 'Dari Spreadsheet ke Aplikasi: Kapan dan Bagaimana | Vanaila',
        description: 'Tanda spreadsheet mulai merugikan, cara menghitung biayanya, dan cara pindah ke aplikasi internal tanpa kehilangan data. Dengan daftar periksa. PDF gratis.'
      },
      title: 'Dari spreadsheet ke aplikasi sendiri',
      lead: 'Cara mengenali kapan spreadsheet sudah tidak cukup, apa yang dibuat lebih dulu, dan cara pindah tanpa kehilangan satu hari kerja.',
      reader: 'Untuk pemilik dan manajer yang timnya bekerja dengan file bersama',
      sections: [
        {
          title: 'Spreadsheet adalah awal yang baik',
          text: `Murah, semua orang bisa memakainya, dan bisa diubah dalam semenit. Selama yang memakai hanya satu atau dua orang, dan kesalahan mudah diperbaiki, pertahankan saja.

Masalahnya datang pelan-pelan. Muncul file kedua, lalu ketiga. Seseorang mengurutkan satu kolom tanpa kolom lainnya. Angka di laporan tidak lagi cocok, dan orang yang membuat rumusnya sudah keluar.`
        },
        {
          title: 'Apakah punya Anda masih cukup?',
          text: 'Centang yang terjadi dalam sebulan terakhir.',
          checks: [
            'Kami mengetik informasi yang sama di dua tempat',
            'Dua orang memegang versi berbeda dari file yang sama',
            'Ada yang bertanya di chat: “file terbaru yang mana?”',
            'Ada yang diubah atau terhapus, dan tidak ada yang tahu oleh siapa',
            'Ada orang yang bisa melihat data yang seharusnya tidak dia lihat',
            'Menyusun satu laporan butuh lebih dari satu jam',
            'Pekerjaan berhenti karena satu orang tidak masuk'
          ],
          after: '**Nol atau satu:** tetap pakai spreadsheet. **Dua atau tiga:** coba dulu perbaikan gratis di bawah. **Empat atau lebih:** mulai hitung kerugiannya.'
        },
        {
          title: 'Coba perbaikan gratis dulu',
          text: `Sering kali Anda bisa bertahan setahun lagi tanpa membeli apa pun:

- Pakai satu file, di satu tempat, dan hapus salinannya.
- Beri setiap jenis informasi lembarnya sendiri: pelanggan, pesanan, produk.
- Beri setiap pesanan dan pelanggan nomor yang tidak pernah berubah.
- Pakai pilihan tetap untuk status dan kategori, supaya tidak ada “selesai”, “Selesai”, dan “beres”.
- Kunci kolom yang berisi rumus.
- Tentukan siapa boleh mengubah apa, dan matikan tautan yang terbuka untuk umum.

Kerapian ini tetap dibutuhkan saat pindah ke aplikasi, jadi tidak ada yang sia-sia.`
        },
        {
          title: 'Hitung kerugiannya',
          text: `Pilih satu pekerjaan yang paling mengganggu. Lalu kalikan:

**orang × menit per hari × hari kerja ÷ 60 = jam per bulan**

Contoh: 5 orang yang masing-masing kehilangan 30 menit sehari, selama 22 hari kerja, kehilangan 55 jam sebulan. Itu lebih dari satu minggu kerja penuh.

Kalikan jam itu dengan biaya satu jam kerja. Tambahkan kesalahan yang harus diperbaiki bulan lalu: kiriman yang salah, invoice yang terlupa. Sekarang Anda punya angka untuk dibandingkan dengan harga. Kalau angkanya kecil, tunggu dulu.`
        },
        {
          title: 'Beli jadi atau buat sendiri?',
          table: {
            head: ['', 'Software siap pakai', 'Aplikasi sendiri'],
            rows: [
              ['Paling cocok', 'Pekerjaan yang sama di mana-mana: pembukuan, penggajian, email', 'Pekerjaan yang Anda lakukan dengan cara sendiri, dan menjadi pembeda'],
              ['Mulai', 'Dalam hitungan hari', 'Beberapa minggu, karena harus dibuat dan diuji'],
              ['Biaya', 'Langganan, sering per pengguna, setiap bulan', 'Lebih besar di awal, lalu hosting dan perawatan'],
              ['Perubahan', 'Anda menyesuaikan diri dengan software', 'Aplikasi menyesuaikan diri dengan Anda'],
              ['Risiko', 'Harga atau fiturnya berubah', 'Anda bergantung pada dokumentasi yang baik dan pembuat yang bisa dihubungi']
            ]
          },
          after: 'Lihat dulu software yang siap pakai. Kalau Anda hanya akan memakai sebagian kecilnya, atau tetap butuh spreadsheet di sampingnya, aplikasi sendiri mulai masuk akal.'
        },
        {
          title: 'Buat bagian terkecil yang berguna dulu',
          text: `Kesalahan paling umum adalah membuat semuanya sekaligus. Pilih satu proses dari awal sampai akhir, misalnya “dari pesanan sampai terkirim”, dan tinggalkan sisanya.

Tulis di satu halaman:

1. Apa yang memulai pekerjaan ini?
2. Siapa mengerjakan apa, dengan urutan apa?
3. Apa yang harus diputuskan, dan oleh siapa?
4. Apa yang paling sering salah?
5. Bagaimana Anda tahu pekerjaan itu selesai?

Minta orang yang mengerjakannya setiap hari memeriksa halaman itu. Mereka tahu pengecualiannya, dan pengecualian itulah yang menentukan apakah aplikasinya dipakai.`
        },
        {
          title: 'Pindah tanpa kehilangan data',
          text: 'Hari pindah adalah hari yang paling berisiko. Rencanakan.',
          checks: [
            'Rapikan data lama: tidak ganda, tidak ada baris kosong, satu cara menulis tanggal',
            'Pindahkan salinannya dulu, lalu cocokkan totalnya dengan file lama',
            'Minta dua atau tiga orang memakainya selama seminggu',
            'Periksa apa yang bisa dilihat dan diubah setiap peran',
            'Pilih hari yang sepi untuk pindah',
            'Jadikan file lama hanya bisa dibaca, dan simpan',
            'Tahu cara kembali kalau gagal',
            'Uji apakah cadangan data benar-benar bisa dipulihkan'
          ]
        },
        {
          title: 'Yang harus disepakati tertulis',
          text: `- Apa yang bisa dilakukan versi pertama, dan apa yang belum.
- Siapa pemilik kode dan datanya. Seharusnya Anda.
- Bagaimana data pribadi pelanggan dan karyawan ditangani, dan siapa yang bisa membukanya.
- Bagaimana harga perubahan dihitung setelah aplikasi berjalan.
- Siapa yang memperbaiki kesalahan, dan berapa lama itu gratis.
- Berapa biaya hosting dan perawatan setiap bulan.

Di kami, aplikasi untuk satu proses mulai ${priceId}. Anda melihat harga penuhnya sebelum kami mulai, dan kodenya milik Anda.`
        }
      ],
      offer: {
        title: 'Pekerjaan mana yang ingin Anda singkirkan?',
        text: 'Ceritakan prosesnya dalam dua atau tiga kalimat. Kami sampaikan apakah aplikasi sepadan, atau cukup spreadsheet yang lebih rapi.',
        cta: 'Ceritakan lewat WhatsApp',
        message: 'Halo Vanaila, saya sudah baca panduan pindah dari spreadsheet. Pekerjaan yang paling menyita waktu kami: '
      }
    }
  })
};
