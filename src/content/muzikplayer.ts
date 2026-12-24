import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const custom = servicePricesMillion['service-custom-business-tools'];

// installers follows the order of the install commands in MuzikPlayerPageView.
export const muzikPlayerCopy = defineCopy({
  en: {
    seo: {
      title: 'MuzikPlayer | Free hi-fi music player for Linux',
      description:
        'Free, open-source Linux audio player for your local FLAC, MP3 and DSD files. Bit-perfect sound through PipeWire, synced lyrics, waveforms and fast search.'
    },
    get: 'Get MuzikPlayer',
    hero: {
      title: 'Your music files, played bit for bit.',
      accent: 'A player for Linux.',
      text: 'MuzikPlayer plays the albums you already own, with the lyrics scrolling along.',
      price: 'Free and open source',
      alt: 'MuzikPlayer playing a track, with cover art, waveform, synced lyrics and the play queue'
    },
    check: {
      heading: 'Will it play your collection?',
      format: 'What do you listen to?',
      streaming: 'Streaming only',
      computer: 'On what computer?',
      yes: 'Yes.',
      no: 'No.',
      linuxOnly: (computer: string) => `MuzikPlayer is made for Linux, so it won't run on ${computer}.`,
      filesOnly: 'MuzikPlayer plays music files saved on your computer, not streaming services.',
      plays: (format: string, lossless: boolean) =>
        `${format} plays on Linux${lossless ? ' at its original quality, up to 24-bit and 192 kHz' : ''}. Point the player at your music folder and press play.`,
      installer: 'Choose your installer',
      others: 'See what else we make'
    },
    lyrics: {
      heading: 'Sing the right line at the right time.',
      lead: 'Add an LRC lyrics file and each line lights up as it is sung.',
      play: 'Play the lyrics',
      pause: 'Pause the lyrics',
      label: 'Example lyrics, choose a line'
    },
    library: {
      heading: 'Find that song in a big collection.',
      text: 'Press Ctrl+K and type a few letters. You can also browse by album, artist or genre.',
      alt: 'MuzikPlayer library with tracks, albums, genres and file formats'
    },
    sound: {
      heading: 'What you hear is the file.',
      lead: 'Many desktops change the sample rate before sound reaches your speakers. MuzikPlayer can send the original straight to your audio device through PipeWire or ALSA.',
      extras: [
        ['Media keys', 'Play, pause and skip from your keyboard or lock screen'],
        ['A-B loop', 'Repeat one passage while you learn it'],
        ['Waveform', 'See the loud part coming before you reach it'],
        ['ListenBrainz', 'Keep a history of what you played'],
        ['Light and dark', 'Follows your desktop theme, or the one you choose']
      ]
    },
    install: {
      heading: 'Install it with one command.',
      lead: 'Download the file for your system from GitHub first. Everything the player needs is already inside.',
      cta: 'Go to the downloads',
      installers: ['Ubuntu, Debian or Mint', 'Fedora or openSUSE', 'Flatpak', 'Any other Linux, no admin rights']
    },
    custom: {
      heading: 'Need software that nobody sells?',
      lead: `We build tools for businesses too, from ${priceInMillions.en(custom)}. You get a fixed quote before work starts, and you own the code.`,
      cta: 'Tell us what you need',
      message: 'Hi Vanaila, I am looking for software that can: '
    },
    closing: { title: 'Go on, play the good album.', note: 'Free for Linux, from our GitHub page.' }
  },
  id: {
    seo: {
      title: 'MuzikPlayer | Pemutar Musik Hi-Fi Gratis untuk Linux',
      description:
        'Pemutar audio Linux gratis dan open source untuk file FLAC, MP3, dan DSD Anda. Suara bit-perfect lewat PipeWire, lirik sinkron, waveform, dan pencarian cepat.'
    },
    get: 'Unduh MuzikPlayer',
    hero: {
      title: 'File musik Anda, diputar apa adanya.',
      accent: 'Pemutar untuk Linux.',
      text: 'MuzikPlayer memutar album yang sudah Anda miliki, dengan lirik yang ikut berjalan.',
      price: 'Gratis dan open source',
      alt: 'MuzikPlayer memutar lagu, dengan sampul album, waveform, lirik sinkron, dan antrean putar'
    },
    check: {
      heading: 'Bisakah memutar koleksi Anda?',
      format: 'Apa yang Anda dengarkan?',
      streaming: 'Hanya streaming',
      computer: 'Di komputer apa?',
      yes: 'Bisa.',
      no: 'Tidak.',
      linuxOnly: (computer) => `MuzikPlayer dibuat untuk Linux, jadi tidak berjalan di ${computer}.`,
      filesOnly: 'MuzikPlayer memutar file musik yang tersimpan di komputer Anda, bukan layanan streaming.',
      plays: (format, lossless) =>
        `${format} bisa diputar di Linux${lossless ? ' dengan kualitas aslinya, sampai 24-bit dan 192 kHz' : ''}. Arahkan ke folder musik Anda, lalu tekan putar.`,
      installer: 'Pilih pemasangnya',
      others: 'Lihat produk kami yang lain'
    },
    lyrics: {
      heading: 'Nyanyikan baris yang tepat di saat yang tepat.',
      lead: 'Tambahkan file lirik LRC, dan setiap baris menyala saat dinyanyikan.',
      play: 'Putar liriknya',
      pause: 'Jeda liriknya',
      label: 'Contoh lirik, pilih satu baris'
    },
    library: {
      heading: 'Temukan lagu itu di koleksi yang besar.',
      text: 'Tekan Ctrl+K dan ketik beberapa huruf. Bisa juga menjelajah per album, artis, atau genre.',
      alt: 'Pustaka MuzikPlayer dengan lagu, album, genre, dan format file'
    },
    sound: {
      heading: 'Yang Anda dengar adalah file aslinya.',
      lead: 'Banyak desktop mengubah sample rate sebelum suara sampai ke speaker. MuzikPlayer bisa mengirim audio aslinya langsung ke perangkat Anda lewat PipeWire atau ALSA.',
      extras: [
        ['Tombol media', 'Putar, jeda, dan lompati lagu dari keyboard atau layar kunci'],
        ['Ulang A-B', 'Ulangi satu bagian selama Anda mempelajarinya'],
        ['Waveform', 'Lihat bagian yang keras sebelum lagunya sampai ke sana'],
        ['ListenBrainz', 'Simpan riwayat lagu yang Anda putar'],
        ['Terang dan gelap', 'Mengikuti tema desktop, atau tema pilihan Anda']
      ]
    },
    install: {
      heading: 'Pasang dengan satu perintah.',
      lead: 'Unduh dulu file untuk sistem Anda dari GitHub. Semua yang dibutuhkan pemutarnya sudah ada di dalam.',
      cta: 'Buka halaman unduhan',
      installers: ['Ubuntu, Debian, atau Mint', 'Fedora atau openSUSE', 'Flatpak', 'Linux lainnya, tanpa hak admin']
    },
    custom: {
      heading: 'Butuh software yang tidak dijual di mana pun?',
      lead: `Kami juga membuat aplikasi untuk bisnis, mulai ${priceInMillions.id(custom)}. Harganya pasti sebelum pekerjaan dimulai, dan kodenya milik Anda.`,
      cta: 'Ceritakan kebutuhan Anda',
      message: 'Halo Vanaila, saya mencari software yang bisa: '
    },
    closing: { title: 'Ayo, putar album yang bagus itu.', note: 'Gratis untuk Linux, dari halaman GitHub kami.' }
  }
});
