import type { InvitationLanguage } from '@/config/invitation-options';
import { copyFor, defineCopy } from '@/i18n/pageCopy';

/**
 * Every word that our side writes on a wedding invitation, in the language the couple chose. Headings that belong to
 * one design are in the file of that design. `script` goes to inv.js, so it holds plain texts only: `{n}` is a number.
 */
export const invitationPageCopy = defineCopy({
  en: {
    wedding: 'Wedding invitation',
    forGuest: 'For',
    bride: 'Bride',
    groom: 'Groom',
    event: 'Event',
    place: 'Venue',
    to: 'to',
    map: 'See map',
    save: 'Save the date',
    photo: 'Photo',
    yourPhoto: 'Your photo',
    guestName: 'Guest Name',
    playFilm: 'Play the film',
    accountName: 'Name:',
    copy: 'Copy',
    live: 'Livestream',
    liveText: 'For those who cannot be with us',
    openLive: 'Watch live',
    madeBy: 'Invitation by Vanaila',
    days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds',
    reply: {
      closed: 'The last day to answer has passed. Please contact the couple directly.',
      ask: 'Please let us know if you can join us.',
      askUntil: (date: string) => `Please answer by ${date}.`,
      question: 'Can you join us?',
      yes: 'Yes, gladly',
      no: 'Sorry, I cannot',
      count: 'Number of guests',
      less: 'Fewer', more: 'More',
      seats: (n: number) => `This invitation is for ${n} ${n === 1 ? 'person' : 'people'}.`,
      wish: 'Your wishes',
      wishHint: 'Write your wishes for the couple',
      privacy: 'Your name and wishes are shown on this invitation.',
      privacyLink: 'Privacy',
      send: 'Send'
    },
    script: {
      music: 'Music',
      copied: 'Copied', hold: 'Hold the number', copy: 'Copy',
      seeYou: 'See you on our happy day', thanks: 'Thank you for letting us know',
      person: '{n} person', people: '{n} people',
      showCode: 'Show this code at the entrance. It works only once.',
      wishes: 'Your wishes mean a lot to us.',
      change: 'Change my answer',
      sending: 'Sending…', send: 'Send',
      failed: 'Not sent yet. Check your connection and try again.'
    },
    errors: {
      incomplete: 'The answer is not complete. Please check it again.',
      late: 'The last day to answer has passed.',
      fixed: 'This answer can no longer be changed.',
      slow: 'Too many tries. Please wait a few minutes.',
      closed: 'This invitation is not open.',
      server: 'Something went wrong. Please try again.'
    },
    notOpen: ['Not open yet', 'The couple is still preparing this invitation. Please come back later.'],
    ended: ['Thank you', 'This invitation has ended. Thank you for your wishes and your company.']
  },
  id: {
    wedding: 'Undangan pernikahan',
    forGuest: 'Untuk',
    bride: 'Mempelai',
    groom: 'Pasangan',
    event: 'Acara',
    place: 'Tempat acara',
    to: 'sampai',
    map: 'Lihat peta',
    save: 'Simpan tanggal',
    photo: 'Foto',
    yourPhoto: 'Foto Anda',
    guestName: 'Nama Tamu',
    playFilm: 'Putar film',
    accountName: 'a.n.',
    copy: 'Salin',
    live: 'Siaran langsung',
    liveText: 'Bagi Anda yang berhalangan hadir',
    openLive: 'Buka siaran',
    madeBy: 'Undangan oleh Vanaila',
    days: 'hari', hours: 'jam', minutes: 'menit', seconds: 'detik',
    reply: {
      closed: 'Batas waktu konfirmasi telah lewat. Silakan hubungi kedua mempelai secara langsung.',
      ask: 'Mohon kabari kami apabila Anda dapat hadir.',
      askUntil: (date: string) => `Mohon kabari kami sebelum ${date} berakhir.`,
      question: 'Apakah Anda dapat hadir?',
      yes: 'Dengan senang hati',
      no: 'Belum bisa hadir',
      count: 'Jumlah yang hadir',
      less: 'Kurangi', more: 'Tambah',
      seats: (n: number) => `Undangan ini berlaku untuk ${n} orang.`,
      wish: 'Ucapan dan doa',
      wishHint: 'Tulis ucapan Anda untuk kedua mempelai',
      privacy: 'Nama dan ucapan Anda tampil di undangan ini.',
      privacyLink: 'Privasi',
      send: 'Kirim'
    },
    script: {
      music: 'Musik',
      copied: 'Tersalin', hold: 'Tahan nomor', copy: 'Salin',
      seeYou: 'Sampai jumpa di hari bahagia kami', thanks: 'Terima kasih atas kabarnya',
      person: '{n} orang', people: '{n} orang',
      showCode: 'Tunjukkan kode ini di pintu masuk. Hanya berlaku satu kali.',
      wishes: 'Doa Anda sangat berarti bagi kami.',
      change: 'Ubah jawaban',
      sending: 'Mengirim…', send: 'Kirim',
      failed: 'Belum terkirim. Periksa koneksi Anda, lalu coba lagi.'
    },
    errors: {
      incomplete: 'Jawaban belum lengkap. Silakan periksa kembali.',
      late: 'Batas waktu konfirmasi telah lewat.',
      fixed: 'Jawaban tidak dapat diubah lagi.',
      slow: 'Terlalu banyak percobaan. Tunggu beberapa menit.',
      closed: 'Undangan ini tidak dibuka.',
      server: 'Ada gangguan. Silakan coba lagi.'
    },
    notOpen: ['Undangan belum dibuka', 'Kedua mempelai masih menyiapkan undangan ini. Silakan kembali lagi nanti.'],
    ended: ['Terima kasih', 'Undangan ini telah berakhir. Terima kasih atas doa dan kehadiran Anda.']
  }
});

export type InvitationWords = (typeof invitationPageCopy)['id'];
export const wordsFor = (language: InvitationLanguage): InvitationWords => copyFor(invitationPageCopy, language);
