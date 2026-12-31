import { songSourceMb, type InvitationLanguage } from '@/config/invitation-options';
import type { InvitationData, InvitationEvent } from '@/features/invitations/types';
import { hours, longDate } from '@/features/invitations/when';
import { defineCopy } from '@/i18n/pageCopy';

/** Words of the invitation editor. Customers see both languages; the admin always sees the English ones. */
export const editorCopy = defineCopy({
  en: {
    errors: {
      offline: 'No connection. Check your internet and try again.',
      server: 'Something went wrong on our side. Please try again.',
      login: 'You have been logged out. Reload the page and log in again.',
      slow: 'Too many tries. Wait a few minutes, then try again.',
      unavailable: 'Invitations are not available right now. Please contact us on WhatsApp.',
      missing: 'This invitation no longer exists.',
      fields: 'One of the fields is not filled in correctly.',
      forbidden: 'You cannot do this.',
      drafts: 'You already have two invitations that are not paid yet. Delete one or finish it first.',
      fixed: 'Names and dates cannot change once the invitation is published. Contact us if something is wrong.',
      ordered: 'You have already ordered this package. Contact us to change it.',
      photos: 'This package has no room for more photos.',
      guests: 'This is more guests than the package allows.',
      incomplete: 'Some required parts are still empty.',
      date: 'Fill in the date of every event first. Without it guests would see a wrong date.',
      picture: 'This photo cannot be opened. Use a JPG or PNG.',
      big: 'This photo is too large.',
      upload: 'The photo could not be saved. Please try again.',
      song: 'We cannot read this file as a song. Songs from Apple Music or Spotify are locked. Choose an MP3 or M4A file.',
      songSize: `The song is too large. Choose one of at most ${songSourceMb} MB.`,
      allowed: 'Please tick the box first: we are allowed to use this song.',
      taken: 'This email already has an account. Log in instead.',
      wrong: 'The email or password is not right.',
      expired: 'This link has expired or was already used. Ask us for a new one.'
    } as Record<string, string>,
    status: { draft: 'Draft', waiting: 'Waiting for payment', live: 'Published' },
    saved: 'All changes saved',
    saving: 'Saving…',
    unsaved: 'Not saved yet',
    retry: 'Try again',
    tabs: { details: 'Invitation', guests: 'Guests', album: 'Album', order: 'Package' },
    back: 'All invitations',
    preview: 'See invitation',
    closePreview: 'Back to the form',
    design: 'Design',
    fromEnvelope: 'Play with animation',
    insideOnly: 'Show the inside',
    previewNote: (guest: string) => `Updates by itself. “${guest}” becomes the name of each guest.`,
    language: 'Language of the invitation',
    languageHelp: 'Everything we write on the invitation changes. What you typed stays as it is.',
    required: 'Required',
    optional: 'Optional',
    done: 'Done',
    add: 'Add',
    remove: 'Remove',
    fixedNote: 'The invitation is published, so names and dates are fixed. Contact us if one of them is wrong.',
    sections: {
      couple: ['The couple', 'Names, parents and portraits'],
      events: ['Date and place', 'Ceremony, reception and other events'],
      photos: ['Photos', 'Main photo and gallery'],
      words: ['Greeting and verse', 'Ready-made texts you can change'],
      story: ['Your story', 'How you met, and small facts about you'],
      dress: ['Dress code', 'Colours for your guests'],
      gifts: ['Gifts', 'Bank accounts or e-wallets'],
      more: ['Film, livestream and notes', 'Links and practical information'],
      reply: ['RSVP', 'Last day to answer and a note for guests'],
      fonts: ['Letters', 'How your names and titles are written'],
      music: ['Song and music', 'Choose a melody or upload your own song'],
      booth: ['Photobooth', 'Guests take photos at your invitation']
    },
    couple: {
      heading: 'Heading above the portraits', headingHint: 'Leave empty to use ours', headingExample: 'The bride and groom',
      bride: 'Bride', groom: 'Groom', short: 'Nickname', shortHint: 'Shown in large letters on the cover',
      full: 'Full name with titles', parents: 'Parents', parentsExample: 'Daughter of Mr … & Mrs …', parentsExampleGroom: 'Son of Mr … & Mrs …', photo: 'Portrait'
    },
    events: {
      one: 'Event', title: 'Name of the event', date: 'Date', from: 'Starts', to: 'Ends', zone: 'Time zone',
      place: 'Place', address: 'Address', map: 'Google Maps link', mapHint: 'Leave empty and we search for the address', city: 'City on the cover', add: 'Add another event'
    },
    photos: {
      main: 'Main photo', mainHint: 'The large photo of the two of you. A standing (portrait) photo works best. It does not appear in the gallery again.',
      gallery: 'Gallery', galleryHint: 'Choose several at once, or drag them here. Photos that are too large are made smaller by themselves.',
      choose: 'Choose photos', chooseOne: 'Choose photo', replace: 'Replace', busy: (n: number) => `Sending ${n} photo${n === 1 ? '' : 's'}…`,
      count: (used: number, all: number) => `${used} of ${all} photos used`,
      failed: (name: string) => `${name}: `, skipped: (n: number) => `${n} photo${n === 1 ? ' was' : 's were'} skipped: your package is full.`,
      earlier: 'Move forward', later: 'Move back', full: 'Your package is full. Remove a photo or choose a larger package.'
    },
    words: {
      style: 'Start with a ready-made text', islamic: 'Islamic', general: 'General', christian: 'Christian',
      welcome: 'Greeting', welcomeHint: '{tamu} becomes the name of the guest', verse: 'Verse or quote', source: 'Source', thanks: 'Closing words'
    },
    story: {
      moments: 'Moments', year: 'Year', title: 'Title', text: 'What happened', photo: 'Photo', addMoment: 'Add a moment',
      facts: 'Get to know us', question: 'Question', questionExample: 'Who fell in love first?', answer: 'Answer', addFact: 'Add a question',
      photos: 'Show photos in our story', photosHelp: 'Without photos your story is shown as a timeline.'
    },
    dress: { text: 'Text', textExample: 'We would love to see you in these colours.', colors: 'Colours', name: 'Name of the colour', addColor: 'Add a colour', note: 'Small note' },
    gifts: { text: 'Text', bank: 'Bank or e-wallet', number: 'Account number', name: 'Account holder', add: 'Add an account' },
    more: {
      film: 'Film link', filmHint: 'YouTube, Vimeo, Google Drive, Instagram or TikTok', live: 'Livestream link', liveHint: 'YouTube, Instagram, TikTok, Facebook, Zoom or Google Meet',
      notes: 'Good to know', noteTitle: 'Title', noteTitleExample: 'Parking', noteText: 'Text', addNote: 'Add a note'
    },
    replyUntil: 'Last day to answer',
    replyNote: {
      on: 'Note at the reply', onHelp: 'For example: only the invited person can come.', text: 'Note',
      who: 'Who sees it?', alone: 'Guests with 1 seat', aloneHelp: 'Set the seats in the Guests tab', all: 'All guests', allHelp: 'On every invitation', preview: 'In the preview you always see it.'
    },
    fonts: { own: 'From the design', sample: ['Laras', 'Bima'] },
    music: {
      which: 'Which music?', ours: 'A melody from us', oursHelp: 'Free of charge, ready to use', own: 'Our own song', ownHelp: 'You upload one song file', none: 'No music', noneHelp: 'The invitation stays quiet',
      pick: 'Choose a melody', listen: 'Listen', stop: 'Stop', allow: 'We are allowed to use this song', allowNote: 'Songs by known artists normally need permission.',
      upload: 'Choose a song', replace: 'Choose another song', uploading: 'Preparing the song…', limit: `MP3 or M4A, at most ${songSourceMb} MB. We make large files smaller, which can take a minute.`, player: 'Listen to your song',
      start: 'Start at (minutes:seconds)', startHint: 'For example 0:45 skips a long opening.', startHere: 'Start where the player is now',
      missing: 'No song yet', fallback: 'Until you upload a song, our melody plays.'
    },
    booth: {
      on: 'Photobooth in our invitation', onHelp: 'Guests take photos with their phone, in the frame of your design, and download them.',
      stores: (plan: string, n: number, each: number) => `Your ${plan} package keeps ${n} guest photos, up to ${each} from each guest. You find them in the Album tab.`,
      noStore: (plan: string) => `Your ${plan} package does not keep the photos: guests can make and download them.`,
      seen: 'Guest photos are seen by', us: 'Only us', usHelp: 'You see them in the Album tab', all: 'All guests', allHelp: 'Guests also see each other’s photos'
    },
    album: {
      heading: 'Guest photos', count: (n: number, all: number) => (all ? `${n} of ${all} photos` : `${n} photos`), refresh: 'Refresh',
      none: 'No photos yet. What your guests send from the photobooth appears here.',
      notInPlan: (plan: string, from: string) => `Your ${plan} package has no album. Guests can still make and download photos. The album comes with ${from} and larger.`,
      off: 'The photobooth is switched off. You can switch it on in the Invitation tab.', toPlans: 'See packages',
      open: (name: string) => `See the photo from ${name}`, noName: 'A guest', hidden: 'Hidden', hide: 'Hide from guests', show: 'Show to guests',
      download: 'Download', downloadAll: 'Download all', downloading: (n: number, all: number) => `Downloading ${n} of ${all}…`, failed: 'Some photos could not be downloaded. Please try again.',
      remove: 'Delete', removeSure: (name: string) => `Delete this photo from ${name}? This cannot be undone.`, close: 'Close', previous: 'Previous photo', next: 'Next photo'
    },
    badLink: 'This link is not one of the services we allow.',
    guests: {
      heading: 'Guest list', used: (n: number, all: string) => `${n} of ${all} guests`,
      lead: 'Every guest gets a link of their own. The name and number of people are fixed, so a link cannot be changed for someone else.',
      notLive: 'You can already fill in the list. The links start working once the invitation is published.',
      addOne: 'Add one guest', paste: 'Paste a list', name: 'Guest name', nameExample: 'Bapak Hendra & Keluarga', seats: 'People', phone: 'WhatsApp number', group: 'Group', groupExample: 'Family',
      pasteLabel: 'One guest per line: name, people, WhatsApp, group', pasteHint: 'You can copy straight from Excel or Google Sheets. Only the name is required.',
      pasteExample: 'Bapak Hendra & Keluarga, 4, 081234567890, Keluarga\nSinta Maharani, 1, 081298765432, Kantor',
      read: (n: number) => `Add ${n} guest${n === 1 ? '' : 's'}`,
      problem: { name: 'the name is missing or too long', seats: 'the number of people must be 1 to 20', phone: 'the phone number is too long' },
      line: (n: number) => `Line ${n}: `,
      twice: (names: string) => `Already on your list: ${names}`,
      search: 'Search by name or group', filters: { all: 'All', unsent: 'Not sent', silent: 'No answer', coming: 'Coming', declined: 'Not coming', arrived: 'Arrived' },
      send: 'Send on WhatsApp', copy: 'Copy link', copied: 'Copied', edit: 'Edit', save: 'Save', cancel: 'Cancel', more: 'More for',
      newLink: 'Make a new link', newLinkSure: (name: string) => `Make a new link for ${name}? The old link stops working at once.`,
      remove: 'Remove guest', removeSure: (name: string) => `Remove ${name}? Their link stops working and their answer is deleted.`,
      hideWish: 'Hide wish', showWish: 'Show wish', people: (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`,
      sent: 'Sent', opened: 'Opened', coming: (n: number) => `Coming, ${n}`, declined: 'Not coming', arrived: (n: number) => `Arrived, ${n}`,
      message: 'WhatsApp message', messageStyle: 'Start from', messageExample: (name: string) => `What ${name} receives`, messageHint: 'Filled in by itself: {tamu} guest, {link} their link, {mempelai} your names, {acara} every event with date, time and place. For the first event only: {tanggal}, {waktu}, {tempat}. Text between * * is bold.', messageNeeds: 'Keep {link} in the message, otherwise guests receive no invitation.',
      download: 'Download guest list', none: 'No guests yet.', noMatch: 'No guests match.',
      sheet: {
        file: 'Guest list', head: ['Name', 'Group', 'Seats invited', 'WhatsApp number', 'Invitation sent', 'Opened', 'Answer', 'Number coming', 'Wish', 'Arrived', 'Number arrived', 'Personal link'],
        answer: { coming: 'Coming', declined: 'Not coming', none: 'No answer yet' },
        totals: { guests: 'Total guests', seats: 'Total seats invited', coming: 'Total people coming', declined: 'Guests not coming', none: 'Guests with no answer', arrived: 'Total people arrived' }
      },
      totals: { sent: 'sent', opened: 'opened', coming: 'people coming', arrived: 'people arrived' },
      door: 'Guest book at the door', doorText: 'Open this link on the phone at the entrance. It scans the guests’ codes; each code works once. Share it only with your reception team.',
      doorOpen: 'Open guest book', doorNew: 'Make a new link', doorSure: 'Make a new guest book link? The old one stops working at once.', doorMissing: 'Scanning codes at the door is part of Celebration and Signature.'
    },
    order: {
      heading: 'Choose your package', lead: 'One payment. You can fill in everything first and pay when you are happy with it.',
      popular: 'Recommended', months: (n: number | null) => (n === null ? 'Online for good' : `Online until ${n} month${n === 1 ? '' : 's'} after the wedding`),
      photos: (n: number, mb: number) => `${n} photos, up to ${mb} MB each`, guests: (n: number | null) => (n === null ? 'Unlimited guests' : `Up to ${n} guests`),
      album: (n: number) => (n ? `Guest photo album: ${n} photos` : 'Photobooth, guests download their photos'), links: 'A locked link for every guest', wishes: 'Answers and wishes', door: 'Codes scanned at the door', noDoor: 'No codes at the door',
      missing: 'Still needed before you can order', problems: {
        names: 'Names of the couple', welcome: 'Greeting', event: 'Name, date and place of every event', map: 'A Google Maps or Waze link that works',
        gift: 'Bank, number and holder of every account', film: 'A film link that works', live: 'A livestream link that works'
      },
      go: (price: string) => `Order for ${price}`, note: 'After ordering you see how to pay. We add a unique code of at most Rp 999 to the price, so we recognise your payment. The invitation goes online after your payment.',
      waiting: 'Your order is in', waitingText: 'Send us the message below and we reply with the payment details. You can keep changing texts, photos and guests in the meantime.',
      payText: 'Transfer the exact amount, with the last three digits, to one of our accounts, then send us the proof on WhatsApp. We check it and publish your invitation. You can keep changing texts, photos and guests in the meantime.',
      digits: (price: string, digits: string) => `${price} + unique code ${digits}, so we recognise your payment`,
      amount: 'Amount', holder: 'Name:', copy: 'Copy', copied: 'Copied', sendProof: 'I have paid, send the proof',
      paySafe: 'Only pay to the accounts on this page, and check that the name matches.',
      paidMessage: (title: string, code: string, plan: string, price: string) => `Hello Vanaila, I have paid for my wedding invitation. The proof is attached.\n\nInvitation: ${title}\nOrder code: ${code}\nPackage: ${plan} (${price})`,
      send: 'Send order on WhatsApp', code: 'Order code',
      message: (title: string, code: string, plan: string, price: string) => `Hello Vanaila, I would like to pay for my wedding invitation.\n\nInvitation: ${title}\nOrder code: ${code}\nPackage: ${plan} (${price})`,
      live: 'Your invitation is online', liveText: 'Send every guest their own link from the Guests tab.', toGuests: 'Go to guests',
      until: (day: string) => `Online until ${day}`, forever: 'Online without an end date', upgrade: 'Need a larger package? Ask us', upgradeMessage: (title: string, code: string) => `Hello Vanaila, I would like a larger package for my invitation ${title} (${code}).`,
      delete: 'Delete this invitation', deleteSure: 'Delete this invitation with all photos and guests? This cannot be undone.'
    }
  },
  id: {
    errors: {
      offline: 'Tidak ada koneksi. Periksa internet Anda, lalu coba lagi.',
      server: 'Ada gangguan di sistem kami. Silakan coba lagi.',
      login: 'Anda sudah keluar dari akun. Muat ulang halaman ini, lalu masuk lagi.',
      slow: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
      unavailable: 'Layanan undangan sedang tidak tersedia. Silakan hubungi kami lewat WhatsApp.',
      missing: 'Undangan ini sudah tidak ada.',
      fields: 'Ada isian yang belum benar.',
      forbidden: 'Anda tidak bisa melakukan ini.',
      drafts: 'Anda sudah punya dua undangan yang belum dibayar. Hapus salah satu atau selesaikan dulu.',
      fixed: 'Nama dan tanggal tidak bisa diubah setelah undangan terbit. Hubungi kami jika ada yang salah.',
      ordered: 'Paket ini sudah Anda pesan. Hubungi kami untuk menggantinya.',
      photos: 'Jatah foto paket ini sudah penuh.',
      guests: 'Jumlah tamu melebihi batas paket ini.',
      incomplete: 'Masih ada bagian wajib yang kosong.',
      date: 'Isi dulu tanggal setiap acara. Tanpa itu tamu melihat tanggal yang salah.',
      picture: 'Foto ini tidak bisa dibuka. Gunakan JPG atau PNG.',
      big: 'Ukuran foto ini terlalu besar.',
      upload: 'Foto gagal disimpan. Silakan coba lagi.',
      song: 'File ini tidak terbaca sebagai lagu. Lagu dari Apple Music atau Spotify terkunci. Pilih file MP3 atau M4A.',
      songSize: `Ukuran lagu terlalu besar. Pilih yang maksimal ${songSourceMb} MB.`,
      allowed: 'Centang dulu kotaknya: kami boleh memakai lagu ini.',
      taken: 'Email ini sudah punya akun. Silakan masuk.',
      wrong: 'Email atau kata sandi salah.',
      expired: 'Tautan ini sudah kedaluwarsa atau sudah dipakai. Minta tautan baru kepada kami.'
    } as Record<string, string>,
    status: { draft: 'Draf', waiting: 'Menunggu pembayaran', live: 'Sudah terbit' },
    saved: 'Semua perubahan tersimpan',
    saving: 'Menyimpan…',
    unsaved: 'Belum tersimpan',
    retry: 'Coba lagi',
    tabs: { details: 'Isi undangan', guests: 'Tamu', album: 'Album', order: 'Paket' },
    back: 'Semua undangan',
    preview: 'Lihat undangan',
    closePreview: 'Kembali mengisi',
    design: 'Desain',
    fromEnvelope: 'Putar dengan animasi',
    insideOnly: 'Lihat isinya saja',
    previewNote: (guest: string) => `Berubah otomatis. “${guest}” akan menjadi nama setiap tamu.`,
    language: 'Bahasa undangan',
    languageHelp: 'Semua tulisan dari kami ikut berganti. Yang Anda ketik sendiri tetap.',
    required: 'Wajib',
    optional: 'Opsional',
    done: 'Lengkap',
    add: 'Tambah',
    remove: 'Hapus',
    fixedNote: 'Undangan sudah terbit, jadi nama dan tanggal tidak bisa diubah. Hubungi kami jika ada yang salah.',
    sections: {
      couple: ['Mempelai', 'Nama, orang tua, dan foto masing-masing'],
      events: ['Tanggal dan tempat', 'Akad, resepsi, dan acara lain'],
      photos: ['Foto', 'Foto utama dan galeri'],
      words: ['Salam dan ayat', 'Teks siap pakai yang bisa diubah'],
      story: ['Kisah Anda', 'Awal bertemu dan hal kecil tentang Anda berdua'],
      dress: ['Busana', 'Warna pakaian untuk tamu'],
      gifts: ['Tanda kasih', 'Rekening bank atau dompet digital'],
      more: ['Film, siaran langsung, dan catatan', 'Tautan dan informasi praktis'],
      reply: ['RSVP', 'Batas konfirmasi dan catatan untuk tamu'],
      fonts: ['Huruf', 'Bentuk tulisan nama dan judul'],
      music: ['Lagu dan musik', 'Pilih melodi atau unggah lagu sendiri'],
      booth: ['Photobooth', 'Tamu berfoto di undangan Anda']
    },
    couple: {
      heading: 'Judul di atas foto mempelai', headingHint: 'Kosongkan untuk memakai judul dari kami', headingExample: 'Mempelai',
      bride: 'Mempelai wanita', groom: 'Mempelai pria', short: 'Nama panggilan', shortHint: 'Tampil besar di sampul',
      full: 'Nama lengkap dan gelar', parents: 'Orang tua', parentsExample: 'Putri dari Bapak … & Ibu …', parentsExampleGroom: 'Putra dari Bapak … & Ibu …', photo: 'Foto'
    },
    events: {
      one: 'Acara', title: 'Nama acara', date: 'Tanggal', from: 'Mulai', to: 'Selesai', zone: 'Zona waktu',
      place: 'Tempat', address: 'Alamat', map: 'Tautan Google Maps', mapHint: 'Boleh kosong, kami carikan dari alamatnya', city: 'Kota di sampul', add: 'Tambah acara'
    },
    photos: {
      main: 'Foto utama', mainHint: 'Foto besar Anda berdua. Paling bagus foto tegak. Foto ini tidak muncul lagi di galeri.',
      gallery: 'Galeri', galleryHint: 'Pilih beberapa sekaligus, atau seret ke sini. Foto yang terlalu besar otomatis dikecilkan.',
      choose: 'Pilih foto', chooseOne: 'Pilih foto', replace: 'Ganti', busy: (n: number) => `Mengirim ${n} foto…`,
      count: (used: number, all: number) => `${used} dari ${all} foto terpakai`,
      failed: (name: string) => `${name}: `, skipped: (n: number) => `${n} foto dilewati karena jatah paket penuh.`,
      earlier: 'Pindah ke depan', later: 'Pindah ke belakang', full: 'Jatah foto penuh. Hapus satu foto atau pilih paket yang lebih besar.'
    },
    words: {
      style: 'Mulai dari teks siap pakai', islamic: 'Islami', general: 'Umum', christian: 'Kristiani',
      welcome: 'Salam', welcomeHint: '{tamu} akan menjadi nama tamu', verse: 'Ayat atau kutipan', source: 'Sumber', thanks: 'Kata penutup'
    },
    story: {
      moments: 'Momen', year: 'Tahun', title: 'Judul', text: 'Ceritanya', photo: 'Foto', addMoment: 'Tambah momen',
      facts: 'Mengenal kami', question: 'Pertanyaan', questionExample: 'Siapa yang jatuh cinta duluan?', answer: 'Jawaban', addFact: 'Tambah pertanyaan',
      photos: 'Tampilkan foto di kisah kami', photosHelp: 'Tanpa foto, kisah Anda tampil sebagai garis waktu.'
    },
    dress: { text: 'Teks', textExample: 'Kami akan senang bila Anda mengenakan warna berikut.', colors: 'Warna', name: 'Nama warna', addColor: 'Tambah warna', note: 'Catatan kecil' },
    gifts: { text: 'Teks', bank: 'Bank atau dompet digital', number: 'Nomor rekening', name: 'Atas nama', add: 'Tambah rekening' },
    more: {
      film: 'Tautan film', filmHint: 'YouTube, Vimeo, Google Drive, Instagram, atau TikTok', live: 'Tautan siaran langsung', liveHint: 'YouTube, Instagram, TikTok, Facebook, Zoom, atau Google Meet',
      notes: 'Perlu diketahui', noteTitle: 'Judul', noteTitleExample: 'Parkir', noteText: 'Teks', addNote: 'Tambah catatan'
    },
    replyUntil: 'Hari terakhir konfirmasi',
    replyNote: {
      on: 'Catatan di bagian RSVP', onHelp: 'Misalnya: undangan hanya untuk satu orang, tanpa pasangan.', text: 'Catatan',
      who: 'Siapa yang melihatnya?', alone: 'Tamu dengan 1 kursi', aloneHelp: 'Jumlah kursi diatur di tab Tamu', all: 'Semua tamu', allHelp: 'Di setiap undangan', preview: 'Di pratinjau, catatan ini selalu tampil.'
    },
    fonts: { own: 'Dari desain', sample: ['Laras', 'Bima'] },
    music: {
      which: 'Musik yang mana?', ours: 'Melodi dari kami', oursHelp: 'Gratis, siap pakai', own: 'Lagu kami sendiri', ownHelp: 'Anda unggah satu file lagu', none: 'Tanpa musik', noneHelp: 'Undangan tampil tanpa suara',
      pick: 'Pilih melodi', listen: 'Dengar', stop: 'Berhenti', allow: 'Kami boleh memakai lagu ini', allowNote: 'Lagu dari penyanyi terkenal biasanya perlu izin.',
      upload: 'Pilih lagu', replace: 'Ganti lagu', uploading: 'Menyiapkan lagu…', limit: `MP3 atau M4A, maksimal ${songSourceMb} MB. File besar kami kecilkan, bisa sampai satu menit.`, player: 'Dengarkan lagu Anda',
      start: 'Mulai dari (menit:detik)', startHint: 'Misalnya 0:45 untuk melewati intro yang panjang.', startHere: 'Mulai dari posisi pemutar sekarang',
      missing: 'Belum ada lagu', fallback: 'Selama belum ada lagu, melodi dari kami yang diputar.'
    },
    booth: {
      on: 'Photobooth di undangan kami', onHelp: 'Tamu berfoto dengan ponsel, dalam bingkai desain Anda, lalu bisa mengunduhnya.',
      stores: (plan: string, n: number, each: number) => `Paket ${plan} menyimpan ${n} foto tamu, maksimal ${each} dari tiap tamu. Lihat di tab Album.`,
      noStore: (plan: string) => `Paket ${plan} tidak menyimpan fotonya: tamu bisa membuat dan mengunduhnya.`,
      seen: 'Foto tamu dilihat oleh', us: 'Hanya kami', usHelp: 'Anda melihatnya di tab Album', all: 'Semua tamu', allHelp: 'Tamu juga melihat foto tamu lain'
    },
    album: {
      heading: 'Foto dari tamu', count: (n: number, all: number) => (all ? `${n} dari ${all} foto` : `${n} foto`), refresh: 'Muat ulang',
      none: 'Belum ada foto. Foto yang dikirim tamu dari photobooth muncul di sini.',
      notInPlan: (plan: string, from: string) => `Paket ${plan} tidak punya album. Tamu tetap bisa membuat dan mengunduh foto. Album ada mulai paket ${from}.`,
      off: 'Photobooth sedang dimatikan. Nyalakan lewat tab Isi undangan.', toPlans: 'Lihat paket',
      open: (name: string) => `Lihat foto dari ${name}`, noName: 'Tamu', hidden: 'Disembunyikan', hide: 'Sembunyikan dari tamu', show: 'Tampilkan ke tamu',
      download: 'Unduh', downloadAll: 'Unduh semua', downloading: (n: number, all: number) => `Mengunduh ${n} dari ${all}…`, failed: 'Ada foto yang gagal diunduh. Silakan coba lagi.',
      remove: 'Hapus', removeSure: (name: string) => `Hapus foto dari ${name}? Ini tidak bisa dibatalkan.`, close: 'Tutup', previous: 'Foto sebelumnya', next: 'Foto berikutnya'
    },
    badLink: 'Tautan ini bukan dari layanan yang bisa dipakai.',
    guests: {
      heading: 'Daftar tamu', used: (n: number, all: string) => `${n} dari ${all} tamu`,
      lead: 'Setiap tamu mendapat tautan sendiri. Nama dan jumlah orangnya terkunci, jadi tautan tidak bisa diubah untuk orang lain.',
      notLive: 'Daftar sudah bisa diisi sekarang. Tautannya aktif setelah undangan terbit.',
      addOne: 'Tambah satu tamu', paste: 'Tempel daftar', name: 'Nama tamu', nameExample: 'Bapak Hendra & Keluarga', seats: 'Orang', phone: 'Nomor WhatsApp', group: 'Kelompok', groupExample: 'Keluarga',
      pasteLabel: 'Satu tamu per baris: nama, jumlah orang, WhatsApp, kelompok', pasteHint: 'Bisa disalin langsung dari Excel atau Google Sheets. Yang wajib hanya nama.',
      pasteExample: 'Bapak Hendra & Keluarga, 4, 081234567890, Keluarga\nSinta Maharani, 1, 081298765432, Kantor',
      read: (n: number) => `Tambah ${n} tamu`,
      problem: { name: 'nama kosong atau terlalu panjang', seats: 'jumlah orang harus 1 sampai 20', phone: 'nomor telepon terlalu panjang' },
      line: (n: number) => `Baris ${n}: `,
      twice: (names: string) => `Sudah ada di daftar: ${names}`,
      search: 'Cari nama atau kelompok', filters: { all: 'Semua', unsent: 'Belum dikirim', silent: 'Belum jawab', coming: 'Hadir', declined: 'Tidak hadir', arrived: 'Sudah datang' },
      send: 'Kirim lewat WhatsApp', copy: 'Salin tautan', copied: 'Tersalin', edit: 'Ubah', save: 'Simpan', cancel: 'Batal', more: 'Pilihan lain untuk',
      newLink: 'Buat tautan baru', newLinkSure: (name: string) => `Buat tautan baru untuk ${name}? Tautan lama langsung tidak berlaku.`,
      remove: 'Hapus tamu', removeSure: (name: string) => `Hapus ${name}? Tautannya tidak berlaku lagi dan jawabannya ikut terhapus.`,
      hideWish: 'Sembunyikan ucapan', showWish: 'Tampilkan ucapan', people: (n: number) => `${n} orang`,
      sent: 'Terkirim', opened: 'Dibuka', coming: (n: number) => `Hadir, ${n}`, declined: 'Tidak hadir', arrived: (n: number) => `Datang, ${n}`,
      message: 'Pesan WhatsApp', messageStyle: 'Mulai dari contoh', messageExample: (name: string) => `Yang diterima ${name}`, messageHint: 'Terisi otomatis: {tamu} nama tamu, {link} tautannya, {mempelai} nama Anda berdua, {acara} semua acara dengan tanggal, waktu, dan tempat. Hanya acara pertama: {tanggal}, {waktu}, {tempat}. Teks di antara * * tampil tebal.', messageNeeds: 'Biarkan {link} ada di pesan. Tanpa itu tamu tidak menerima undangannya.',
      download: 'Unduh daftar tamu', none: 'Belum ada tamu.', noMatch: 'Tidak ada tamu yang cocok.',
      sheet: {
        file: 'Daftar tamu', head: ['Nama', 'Kelompok', 'Jumlah kursi', 'Nomor WhatsApp', 'Undangan dikirim', 'Dibuka', 'Jawaban', 'Jumlah hadir', 'Ucapan', 'Datang', 'Jumlah datang', 'Tautan pribadi'],
        answer: { coming: 'Hadir', declined: 'Tidak hadir', none: 'Belum menjawab' },
        totals: { guests: 'Total tamu', seats: 'Total kursi diundang', coming: 'Total orang hadir', declined: 'Tamu tidak hadir', none: 'Tamu belum menjawab', arrived: 'Total orang datang' }
      },
      totals: { sent: 'terkirim', opened: 'dibuka', coming: 'orang hadir', arrived: 'orang datang' },
      door: 'Buku tamu di pintu masuk', doorText: 'Buka tautan ini di ponsel penerima tamu untuk memindai kode. Setiap kode hanya berlaku sekali. Bagikan hanya kepada penerima tamu Anda.',
      doorOpen: 'Buka buku tamu', doorNew: 'Buat tautan baru', doorSure: 'Buat tautan buku tamu baru? Tautan lama langsung tidak berlaku.', doorMissing: 'Pindai kode di pintu masuk ada di paket Celebration dan Signature.'
    },
    order: {
      heading: 'Pilih paket Anda', lead: 'Sekali bayar. Isi semuanya dulu, bayar setelah Anda puas dengan hasilnya.',
      popular: 'Paling disarankan', months: (n: number | null) => (n === null ? 'Online selamanya' : `Online sampai ${n} bulan setelah acara`),
      photos: (n: number, mb: number) => `${n} foto, maksimal ${String(mb).replace('.', ',')} MB per foto`, guests: (n: number | null) => (n === null ? 'Tamu tanpa batas' : `Sampai ${n} tamu`),
      album: (n: number) => (n ? `Album foto tamu: ${n} foto` : 'Photobooth, tamu mengunduh hasilnya'), links: 'Tautan terkunci untuk setiap tamu', wishes: 'Konfirmasi kehadiran dan ucapan', door: 'Pindai kode di pintu masuk', noDoor: 'Tanpa kode di pintu masuk',
      missing: 'Yang masih perlu diisi sebelum memesan', problems: {
        names: 'Nama kedua mempelai', welcome: 'Salam pembuka', event: 'Nama, tanggal, dan tempat setiap acara', map: 'Tautan Google Maps atau Waze yang benar',
        gift: 'Bank, nomor, dan nama pemilik setiap rekening', film: 'Tautan film yang benar', live: 'Tautan siaran langsung yang benar'
      },
      go: (price: string) => `Pesan ${price}`, note: 'Setelah memesan, Anda melihat cara pembayarannya. Harga ditambah kode unik paling banyak Rp 999 agar pembayaran Anda mudah dikenali. Undangan terbit setelah pembayaran diterima.',
      waiting: 'Pesanan Anda sudah masuk', waitingText: 'Kirim pesan di bawah ini, lalu kami balas dengan cara pembayarannya. Sambil menunggu, teks, foto, dan tamu masih bisa diubah.',
      payText: 'Transfer tepat sesuai jumlah, sampai tiga angka terakhir, ke salah satu rekening kami, lalu kirim buktinya lewat WhatsApp. Kami periksa, lalu undangan Anda terbit. Sambil menunggu, teks, foto, dan tamu masih bisa diubah.',
      digits: (price: string, digits: string) => `${price} + kode unik ${digits}, agar pembayaran Anda mudah dikenali`,
      amount: 'Jumlah', holder: 'a.n.', copy: 'Salin', copied: 'Tersalin', sendProof: 'Sudah bayar, kirim bukti',
      paySafe: 'Bayar hanya ke rekening di halaman ini, dan pastikan namanya sama.',
      paidMessage: (title: string, code: string, plan: string, price: string) => `Halo Vanaila, saya sudah membayar undangan pernikahan saya. Bukti transfernya saya lampirkan.\n\nUndangan: ${title}\nKode pesanan: ${code}\nPaket: ${plan} (${price})`,
      send: 'Kirim pesanan lewat WhatsApp', code: 'Kode pesanan',
      message: (title: string, code: string, plan: string, price: string) => `Halo Vanaila, saya ingin membayar undangan pernikahan saya.\n\nUndangan: ${title}\nKode pesanan: ${code}\nPaket: ${plan} (${price})`,
      live: 'Undangan Anda sudah online', liveText: 'Kirim tautan masing-masing tamu dari tab Tamu.', toGuests: 'Ke daftar tamu',
      until: (day: string) => `Online sampai ${day}`, forever: 'Online tanpa batas waktu', upgrade: 'Perlu paket lebih besar? Tanya kami', upgradeMessage: (title: string, code: string) => `Halo Vanaila, saya ingin paket yang lebih besar untuk undangan ${title} (${code}).`,
      delete: 'Hapus undangan ini', deleteSure: 'Hapus undangan ini beserta semua foto dan tamunya? Ini tidak bisa dibatalkan.'
    }
  }
});

export type EditorCopy = (typeof editorCopy)['en'];

/** Ready-made texts, in the language of the invitation. */
export const greetings = {
  id: {
    islamic: {
      welcome: 'Dengan memohon rahmat Allah, kami mengundang {tamu} untuk hadir di hari kami memulai hidup bersama.',
      verse: '“Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya.”',
      verseSource: 'Ar-Rum 21'
    },
    general: {
      welcome: 'Dengan penuh sukacita, kami mengundang {tamu} untuk hadir di hari kami memulai hidup bersama.',
      verse: '',
      verseSource: ''
    },
    christian: {
      welcome: 'Dengan penuh syukur atas kasih Tuhan, kami mengundang {tamu} untuk hadir di hari pernikahan kami.',
      verse: '“Kasih tidak berkesudahan.”',
      verseSource: '1 Korintus 13:8'
    }
  },
  en: {
    islamic: {
      welcome: 'With the blessing of Allah, we invite {tamu} to join us on the day we begin our life together.',
      verse: '“And of His signs is this: He created for you helpmates from yourselves that ye might find rest in them.”',
      verseSource: 'Ar-Rum 21'
    },
    general: {
      welcome: 'With great joy, we invite {tamu} to join us on the day we begin our life together.',
      verse: '',
      verseSource: ''
    },
    christian: {
      welcome: 'With thanks to God for His love, we invite {tamu} to join us on our wedding day.',
      verse: '“Love never fails.”',
      verseSource: '1 Corinthians 13:8'
    }
  }
} as const;
export type GreetingStyle = keyof (typeof greetings)['id'];

export const firstEvent = {
  id: { islamic: 'Akad Nikah', general: 'Pernikahan', christian: 'Pemberkatan Nikah' },
  en: { islamic: 'Akad Nikah', general: 'Wedding Ceremony', christian: 'Holy Matrimony' }
} as const;

/** The other texts we fill in beforehand. When the couple changes the language, texts they did not touch change along. */
export const readyTexts = {
  id: {
    giftText: 'Kehadiran dan doa Anda adalah hadiah terindah. Apabila ingin mengirim tanda kasih:',
    thanks: 'Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir.',
    reception: 'Resepsi',
    replyNote: 'Kami merayakan hari ini secara sederhana, hanya bersama keluarga dan sahabat terdekat. Terima kasih atas pengertian Anda.'
  },
  en: {
    giftText: 'Your presence and your wishes are the greatest gift. If you would like to send something:',
    thanks: 'It would make us very happy to have you with us.',
    reception: 'Reception',
    replyNote: 'We are keeping our celebration intimate, surrounded by our beloved family and closest friends only. Thank you for your kind understanding.'
  }
} as const;

/** The same invitation in another language. Only texts we filled in ourselves change along; typed ones stay. */
export function inLanguage(data: InvitationData, language: InvitationLanguage): InvitationData {
  const from = data.language;
  if (from === language) return data;
  const styles = ['islamic', 'general', 'christian'] as const;
  const swap = (value: string, pairs: (readonly [string, string])[]) => pairs.find(([ready]) => ready === value)?.[1] ?? value;
  const greeting = (key: 'welcome' | 'verse' | 'verseSource') => swap(data[key], styles.map((style) => [greetings[from][style][key], greetings[language][style][key]]));
  const titles = [...styles.map((style) => [firstEvent[from][style], firstEvent[language][style]] as const), [readyTexts[from].reception, readyTexts[language].reception] as const];
  return {
    ...data,
    language,
    welcome: greeting('welcome'),
    verse: greeting('verse'),
    verseSource: greeting('verseSource'),
    giftText: swap(data.giftText, [[readyTexts[from].giftText, readyTexts[language].giftText]]),
    message: swap(data.message, styles.map((style) => [readyMessage(from, style), readyMessage(language, style)])),
    thanks: swap(data.thanks, [[readyTexts[from].thanks, readyTexts[language].thanks]]),
    replyNote: { ...data.replyNote, text: swap(data.replyNote.text, [[readyTexts[from].replyNote, readyTexts[language].replyNote]]) },
    events: data.events.map((event) => ({ ...event, title: swap(event.title, titles) }))
  };
}

/** What the couple sends to each guest; they can change it. `*…*` is bold on WhatsApp. */
const whatsAppText = {
  id: (hello: string, prayer: string, bye: string) => `${hello}

Kepada Yth.
Bapak/Ibu/Saudara/i
*{tamu}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami, *{mempelai}*, yang akan diselenggarakan pada:

{acara}

Undangan lengkap, petunjuk lokasi, dan konfirmasi kehadiran dapat dibuka melalui tautan berikut:
{link}

Tautan ini dibuat khusus untuk Bapak/Ibu/Saudara/i, sehingga kami mohon untuk tidak membagikannya kepada orang lain.

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Mohon maaf apabila undangan ini hanya dapat kami sampaikan melalui pesan. ${prayer}

Atas perhatian dan doa restunya, kami ucapkan terima kasih.

Salam hangat,
Kami yang berbahagia,
*{mempelai}*${bye}`,
  en: (hello: string, prayer: string, bye: string) => `${hello}

Dear
*{tamu}*,

With great respect and joy, we request the honour of your presence and your blessing at our wedding, *{mempelai}*, which will be held on:

{acara}

The full invitation, directions and your reply can be found here:
{link}

This link was made especially for you, so we kindly ask you not to share it with others.

It would be a great honour and happiness for us to have you with us on this day.

Please forgive us for sending this invitation by message only. ${prayer}

Thank you for your kind attention and your blessing.

Warm regards,
*{mempelai}*${bye}`
};
const salam = ['Assalamu’alaikum Warahmatullahi Wabarakatuh', '\n\nWassalamu’alaikum Warahmatullahi Wabarakatuh'] as const;
const messages = {
  id: {
    islamic: whatsAppText.id(salam[0], 'Semoga Allah SWT senantiasa memberikan kesehatan dan kelapangan kepada kita semua, sehingga dapat berkumpul pada hari yang berbahagia tersebut.', salam[1]),
    general: whatsAppText.id('Salam sejahtera bagi kita semua,', 'Semoga kita semua senantiasa diberikan kesehatan dan kelapangan, sehingga dapat berkumpul pada hari yang berbahagia tersebut.', ''),
    christian: whatsAppText.id('Salam sejahtera dalam kasih Tuhan,', 'Semoga Tuhan senantiasa memberkati kita semua dengan kesehatan, sehingga dapat berkumpul pada hari yang berbahagia tersebut.', '\n\nTuhan memberkati.')
  },
  en: {
    islamic: whatsAppText.en(salam[0], 'May Allah grant us all good health, so that we can gather on this happy day.', salam[1]),
    general: whatsAppText.en('Greetings to you and your family,', 'We wish us all good health, so that we can gather on this happy day.', ''),
    christian: whatsAppText.en('Greetings in the love of God,', 'May God bless us all with good health, so that we can gather on this happy day.', '\n\nGod bless you.')
  }
} as const;
export const greetingStyles = ['islamic', 'general', 'christian'] as const;
export const readyMessage = (language: InvitationLanguage, style: GreetingStyle): string => messages[language][style];

/** The style of the greeting they chose. A couple who wrote their own greeting may still have the verse of that style. */
const styleOf = ({ language, welcome, verse }: InvitationData) =>
  greetingStyles.find((style) => welcome === greetings[language][style].welcome) ?? greetingStyles.find((style) => verse === greetings[language][style].verse) ?? 'islamic';

/** The couple's own message, or ours in the style of their greeting. */
export const messageFor = (data: InvitationData) => (data.message.trim() ? data.message : readyMessage(data.language, styleOf(data)));

/** The message for one guest, with the words between { } filled in from the invitation. */
export function fillMessage(message: string, data: InvitationData, guest: string, link: string) {
  const { language, events } = data;
  const label = language === 'en' ? ['Date', 'Time', 'Venue'] : ['Hari, tanggal', 'Waktu', 'Tempat'];
  const day = (event: InvitationEvent) => (event.date ? longDate(event.date, language) : '');
  const [first] = events;
  const values: Record<string, string> = {
    tamu: guest.trim(), link,
    mempelai: [data.bride.short, data.groom.short].map((name) => name.trim()).filter(Boolean).join(' & '),
    acara: events.map((event) => [
      event.title.trim() && `*${event.title.trim()}*`, day(event) && `${label[0]}: ${day(event)}`, `${label[1]}: ${hours(event, language)}`,
      event.place.trim() && `${label[2]}: ${event.place.trim()}`, event.address.trim()
    ].filter(Boolean).join('\n')).join('\n\n'),
    tanggal: first ? day(first) : '',
    waktu: first ? hours(first, language) : '',
    tempat: first ? [first.place, first.address].map((part) => part.trim()).filter(Boolean).join(', ') : ''
  };
  return message.replace(/\{(\w+)\}/g, (found, name: string) => (Object.hasOwn(values, name) ? values[name] : found));
}
