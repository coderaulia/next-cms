import { defaultAgreement } from '@/content/agreement';
import type { ProposalSettings } from '@/features/proposals/types';

// Our own words and terms for proposals, used until someone changes them in Admin → Documents → Templates and terms.
// The plan, its price and the steps are not here: those come from the service pages in the CMS.
// This repository is public, so nothing belongs here that a client may not read.

const weeks = {
  id: 'Pengerjaan memakan waktu **[jumlah] minggu**, dihitung sejak pembayaran pertama dan bahan dari Anda kami terima.',
  en: 'The work takes **[number] weeks**, counted from the day we have your first payment and your material.'
};

export const defaultSettings: ProposalSettings = {
  rules: { split: [50, 50], largeSplit: [40, 30, 30], largeIdr: 15_000_000, largeUsd: 3500, revisions: 2, fixDays: 30, validDays: 14, tax: 0 },
  agreement: defaultAgreement,
  about: {
    id: 'Vanaila adalah perusahaan software di Bogor, dijalankan oleh PT Vanaila Digital Vision. Kami membuat produk sendiri untuk rekrutmen, HR, dan pelatihan, dan membangun website serta software khusus untuk bisnis.\n\nAnda bicara langsung dengan pendiri kami, yang membalas dalam 24 jam kerja. Hasil pekerjaan yang kami buat khusus untuk Anda menjadi milik Anda.',
    en: 'Vanaila is a software company in Bogor, Indonesia, run by PT Vanaila Digital Vision. We make our own products for hiring, HR and training, and we build websites and custom software for businesses.\n\nYou talk directly to a founder, who replies within 24 business hours. What we build specially for you belongs to you.'
  },
  templates: {
    'service-website-development': {
      id: {
        title: 'Website untuk {client}',
        summary: 'Proposal ini menjelaskan pembuatan website untuk {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Pembelian domain\nHosting di luar vanaila.com/w (di sana gratis untuk tahun pertama)\nFoto profesional',
        needs: 'Logo dan warna brand\nTeks dan foto untuk setiap halaman\nAkses ke domain, jika sudah punya\nSatu orang yang memberi keputusan',
        timeline: weeks.id
      },
      en: {
        title: 'A website for {client}',
        summary: 'This proposal covers building a website for {client} with the **{plan}** plan: what we make, how long it takes and what it costs.',
        excluded: 'Buying a domain\nHosting outside vanaila.com/w (free there for the first year)\nProfessional photography',
        needs: 'Your logo and brand colours\nTexts and photos for each page\nAccess to your domain, if you have one\nOne person who takes decisions',
        timeline: weeks.en
      }
    },
    'service-secure-online-shops': {
      id: {
        title: 'Toko online untuk {client}',
        summary: 'Proposal ini menjelaskan pembuatan toko online untuk {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Pembelian domain dan biaya hosting\nBiaya transaksi dari penyedia pembayaran dan kurir\nFoto produk',
        needs: 'Daftar produk dengan harga, stok, dan foto\nLogo dan warna brand\nAkun penyedia pembayaran atas nama Anda, jika paketnya memakai pembayaran otomatis\nAturan pengiriman dan pengembalian barang',
        timeline: weeks.id
      },
      en: {
        title: 'An online shop for {client}',
        summary: 'This proposal covers building an online shop for {client} with the **{plan}** plan: what we make, how long it takes and what it costs.',
        excluded: 'Buying a domain, and hosting fees\nTransaction fees from payment providers and couriers\nProduct photography',
        needs: 'Your product list with prices, stock and photos\nYour logo and brand colours\nA payment provider account in your name, if your plan has automatic payments\nYour rules for delivery and returns',
        timeline: weeks.en
      }
    },
    'service-custom-business-tools': {
      id: {
        title: 'Software khusus untuk {client}',
        summary: 'Proposal ini menjelaskan pembuatan software untuk alur kerja {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Biaya server dan langganan software lain\nPerbaikan pada sistem lama yang bukan buatan kami\nFitur AI, yang kami hitung terpisah',
        needs: 'Cerita langkah demi langkah tentang cara tim Anda bekerja sekarang\nContoh data, formulir, atau spreadsheet yang dipakai\nAkses ke sistem yang perlu dihubungkan\nSatu orang yang memberi keputusan dan beberapa orang untuk uji coba',
        timeline: weeks.id
      },
      en: {
        title: 'A custom tool for {client}',
        summary: 'This proposal covers building software around the way {client} works, with the **{plan}** plan: what we make, how long it takes and what it costs.',
        excluded: 'Server costs and subscriptions to other software\nRepairs to older systems we did not build\nAI features, which we quote separately',
        needs: 'A step by step account of how your team works now\nExamples of the data, forms or spreadsheets you use\nAccess to the systems we connect to\nOne person who takes decisions, and a few people to try it out',
        timeline: weeks.en
      }
    },
    'service-ai-for-business': {
      id: {
        title: 'AI untuk {client}',
        summary: 'Proposal ini menjelaskan pemakaian AI untuk pekerjaan yang berulang di {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya. AI menyiapkan hasilnya, dan tim Anda memeriksanya sebelum dipakai.',
        excluded: 'Biaya pemakaian dari penyedia AI, yang dibayar langsung dari akun Anda dengan batas bulanan yang kita sepakati\nBiaya server, jika AI berjalan di server Anda sendiri\nKeputusan akhir atas hasil AI, yang tetap ada di tim Anda',
        needs: 'Contoh asli pekerjaan itu, yang bagus dan yang kurang\nPersetujuan Anda atas penyedia AI yang dipakai\nDokumen yang boleh dipakai AI untuk menjawab\nSatu orang yang memeriksa hasil uji coba',
        timeline: weeks.id
      },
      en: {
        title: 'AI for {client}',
        summary: 'This proposal covers using AI for work that repeats at {client}, with the **{plan}** plan: what we make, how long it takes and what it costs. The AI prepares the result, and your team checks it before it is used.',
        excluded: 'Usage fees of the AI provider, paid from your own account with a monthly limit we agree on\nServer costs, if the AI runs on your own server\nThe final decision about what the AI produces, which stays with your team',
        needs: 'Real examples of the task, good and bad\nYour approval of the AI provider we use\nThe documents the AI may answer from\nOne person who checks the test results',
        timeline: weeks.en
      }
    },
    'service-marketing-videos': {
      id: {
        title: 'Video promosi untuk {client}',
        summary: 'Proposal ini menjelaskan pembuatan video promosi untuk {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Suara narator\nVideo yang lebih panjang dari 30 detik\nPengunggahan video dan biaya iklan',
        needs: 'Logo dan warna brand\nFoto produk, jika ada\nFakta dan angka tentang bisnis Anda yang boleh dipakai\nPersetujuan naskah sebelum kami membuat animasinya',
        timeline: 'Video pertama siap **[jumlah] hari kerja** setelah Anda menyetujui naskahnya.'
      },
      en: {
        title: 'Marketing videos for {client}',
        summary: 'This proposal covers making marketing videos for {client} with the **{plan}** plan: what we make, how long it takes and what it costs.',
        excluded: 'A voice-over\nVideos longer than 30 seconds\nPosting the videos, and advertising costs',
        needs: 'Your logo and brand colours\nProduct photos, if you have them\nFacts and figures about your business that we may use\nYour approval of the script before we animate',
        timeline: 'The first video is ready **[number] working days** after you approve the script.'
      }
    },
    'service-mobile-business-app': {
      id: {
        title: 'Aplikasi untuk {client}',
        summary: 'Proposal ini menjelaskan pembuatan aplikasi iPhone dan Android untuk {client} dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Biaya akun developer Apple dan Google\nBiaya server dan layanan lain yang dipakai aplikasi\nLama peninjauan oleh App Store dan Google Play, yang tidak kami tentukan',
        needs: 'Daftar hal yang harus bisa dilakukan pengguna\nLogo dan warna brand\nAkun developer Apple dan Google atas nama Anda\nAkses ke data atau sistem yang dihubungkan',
        timeline: weeks.id
      },
      en: {
        title: 'A mobile app for {client}',
        summary: 'This proposal covers building an iPhone and Android app for {client} with the **{plan}** plan: what we make, how long it takes and what it costs.',
        excluded: 'Fees for the Apple and Google developer accounts\nCosts of servers and other services the app uses\nThe time Apple and Google take to review the app, which we do not control',
        needs: 'A list of what people must be able to do in the app\nYour logo and brand colours\nApple and Google developer accounts in your name\nAccess to the data or systems we connect to',
        timeline: weeks.en
      }
    },
    'service-official-business-email': {
      id: {
        title: 'Email bisnis untuk {client}',
        summary: 'Proposal ini menjelaskan penyiapan email dengan domain {client} sendiri, dengan paket **{plan}**: apa yang kami kerjakan, berapa lama, dan berapa biayanya.',
        excluded: 'Biaya langganan Google Workspace, yang dibayar langsung ke Google\nPembelian dan perpanjangan domain',
        needs: 'Akses ke pengaturan domain Anda\nDaftar nama dan alamat email untuk setiap orang\nInformasi tempat email lama Anda sekarang, jika perlu dipindahkan',
        timeline: 'Pengerjaan memakan waktu **[jumlah] hari kerja**, dihitung sejak pembayaran pertama dan akses domain kami terima.'
      },
      en: {
        title: 'Business email for {client}',
        summary: 'This proposal covers setting up email on {client}’s own domain, with the **{plan}** plan: what we do, how long it takes and what it costs.',
        excluded: 'The Google Workspace subscription, paid directly to Google\nBuying and renewing your domain',
        needs: 'Access to your domain settings\nA list of names and email addresses for each person\nWhere your old email is now, if we have to move it',
        timeline: 'The work takes **[number] working days**, counted from the day we have your first payment and access to your domain.'
      }
    }
  }
};
