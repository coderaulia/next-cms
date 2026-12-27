import { defineCopy } from '@/i18n/pageCopy';

/**
 * The words of the photobooth on an invitation. No "Anda" or "kalian" in Indonesian, so that they suit every design.
 * `script` goes to booth.js: plain texts only, `{n}` is a number.
 */
export const invitationBoothCopy = defineCopy({
  en: {
    pick: 'Choose a keepsake',
    strip: 'Photobooth', stripNote: 'Three photos in one strip',
    polaroid: 'Polaroid', polaroidNote: 'One photo in our frame',
    camera: 'Use the camera', files: 'Choose from phone', back: 'Back',
    shoot: 'Start', turn: 'Switch camera', cancel: 'Close camera',
    frame: 'Frame', bw: 'Black and white', retake: 'Change one photo', again: 'Start over',
    download: 'Download', share: 'Share', send: 'Send to the couple',
    earlier: 'Send a photo made earlier',
    onlyCouple: 'Only the couple can see the photos you send.',
    everyone: 'All invited guests can see the photos you send.',
    privacy: 'Privacy',
    mine: 'Photos you sent', album: 'Photos from our guests',
    script: {
      strip: 'Your photo strip', polaroid: 'Your polaroid', own: 'Your photo',
      frames: { light: 'Light', dark: 'Dark', plain: 'Plain' },
      photo: 'Photo {n}',
      ready: 'Press Start when you are ready.',
      smile: 'Photo {n} of 3',
      shot: 'Photo taken.',
      made: 'Your picture is ready.',
      more: 'Choose {n} more.',
      noCamera: 'The camera cannot be used. Please choose a picture from your phone instead.',
      badFile: 'This picture could not be opened. Please choose another one.',
      sending: 'Sending…', sent: 'Sent. Thank you!',
      pretend: 'Sent. This is an example, so nothing was really sent.',
      failed: 'Not sent yet. Check your connection and try again.',
      full: 'The album is full. You can still download your picture.',
      mineFull: 'You have sent {n} photos, the most for one guest. Delete one to send another.',
      remove: 'Delete', ask: 'Delete this photo?', yes: 'Yes, delete', no: 'Keep',
      removed: 'Photo deleted.', notRemoved: 'Not deleted yet. Please try again.',
      by: 'Photo from {n}'
    }
  },
  id: {
    pick: 'Pilih kenang-kenangan',
    strip: 'Photobooth', stripNote: 'Tiga foto dalam satu strip',
    polaroid: 'Polaroid', polaroidNote: 'Satu foto berbingkai',
    camera: 'Pakai kamera', files: 'Pilih dari ponsel', back: 'Kembali',
    shoot: 'Mulai', turn: 'Ganti kamera', cancel: 'Tutup kamera',
    frame: 'Bingkai', bw: 'Hitam putih', retake: 'Ganti satu foto', again: 'Ulang dari awal',
    download: 'Unduh', share: 'Bagikan', send: 'Kirim ke mempelai',
    earlier: 'Kirim foto yang sudah dibuat',
    onlyCouple: 'Foto yang dikirim hanya dapat dilihat oleh kedua mempelai.',
    everyone: 'Foto yang dikirim dapat dilihat oleh semua tamu undangan.',
    privacy: 'Privasi',
    mine: 'Foto yang sudah dikirim', album: 'Foto dari para tamu',
    script: {
      strip: 'Strip foto', polaroid: 'Foto polaroid', own: 'Foto pilihan',
      frames: { light: 'Terang', dark: 'Gelap', plain: 'Polos' },
      photo: 'Foto {n}',
      ready: 'Tekan Mulai bila sudah siap.',
      smile: 'Foto {n} dari 3',
      shot: 'Foto diambil.',
      made: 'Hasilnya sudah jadi.',
      more: 'Pilih {n} foto lagi.',
      noCamera: 'Kamera tidak dapat dipakai. Silakan pilih foto dari ponsel.',
      badFile: 'Foto ini tidak dapat dibuka. Silakan pilih foto lain.',
      sending: 'Mengirim…', sent: 'Terkirim. Terima kasih!',
      pretend: 'Terkirim. Ini hanya contoh, jadi tidak ada yang benar-benar dikirim.',
      failed: 'Belum terkirim. Periksa koneksi, lalu coba lagi.',
      full: 'Album sudah penuh. Hasil foto tetap dapat diunduh.',
      mineFull: 'Sudah {n} foto terkirim, batas untuk satu tamu. Hapus satu untuk mengirim yang lain.',
      remove: 'Hapus', ask: 'Hapus foto ini?', yes: 'Ya, hapus', no: 'Batal',
      removed: 'Foto dihapus.', notRemoved: 'Belum terhapus. Silakan coba lagi.',
      by: 'Foto dari {n}'
    }
  }
});
