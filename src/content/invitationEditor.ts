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
      picture: 'This photo cannot be opened. Use a JPG or PNG.',
      big: 'This photo is too large.',
      upload: 'The photo could not be saved. Please try again.',
      taken: 'This email already has an account. Log in instead.',
      wrong: 'The email or password is not right.',
      expired: 'This link has expired or was already used. Ask us for a new one.'
    } as Record<string, string>,
    status: { draft: 'Draft', waiting: 'Waiting for payment', live: 'Published' },
    saved: 'All changes saved',
    saving: 'Saving…',
    unsaved: 'Not saved yet',
    retry: 'Try again',
    tabs: { details: 'Invitation', guests: 'Guests', order: 'Package' },
    back: 'All invitations',
    preview: 'See invitation',
    closePreview: 'Back to the form',
    design: 'Design',
    fromEnvelope: 'Play from the cover',
    insideOnly: 'Show the inside',
    previewNote: 'Updates by itself. “Nama Tamu” becomes the name of each guest.',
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
      reply: ['Last day to answer', 'After this day guests can no longer reply']
    },
    couple: {
      bride: 'Bride', groom: 'Groom', short: 'Nickname', shortHint: 'Shown in large letters on the cover',
      full: 'Full name with titles', parents: 'Parents', parentsExample: 'Putri dari Bapak … & Ibu …', photo: 'Portrait'
    },
    events: {
      one: 'Event', title: 'Name of the event', date: 'Date', from: 'Starts', to: 'Ends', zone: 'Time zone',
      place: 'Place', address: 'Address', map: 'Google Maps link', mapHint: 'Leave empty and we search for the address', city: 'City on the cover', add: 'Add another event'
    },
    photos: {
      main: 'Main photo', mainHint: 'The large photo of the two of you. A standing (portrait) photo works best.',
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
      facts: 'Get to know us', question: 'Question', questionExample: 'Siapa yang jatuh cinta duluan?', answer: 'Answer', addFact: 'Add a question'
    },
    dress: { text: 'Text', textExample: 'Kami akan senang bila Anda mengenakan warna berikut.', colors: 'Colours', name: 'Name of the colour', addColor: 'Add a colour', note: 'Small note' },
    gifts: { text: 'Text', bank: 'Bank or e-wallet', number: 'Account number', name: 'Account holder', add: 'Add an account' },
    more: {
      film: 'Film link', filmHint: 'YouTube, Vimeo, Google Drive, Instagram or TikTok', live: 'Livestream link', liveHint: 'YouTube, Instagram, TikTok, Facebook, Zoom or Google Meet',
      notes: 'Good to know', noteTitle: 'Title', noteTitleExample: 'Parkir', noteText: 'Text', addNote: 'Add a note'
    },
    replyUntil: 'Last day to answer',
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
      message: 'WhatsApp message', messageHint: '{tamu} becomes the name, {link} the guest’s own link', messageNeeds: 'Keep {link} in the message, otherwise guests receive no invitation.',
      download: 'Download list (CSV)', none: 'No guests yet.', noMatch: 'No guests match.',
      totals: { sent: 'sent', opened: 'opened', coming: 'people coming', arrived: 'people arrived' },
      door: 'Guest book at the door', doorText: 'Open this link on the phone at the entrance. It scans the guests’ codes; each code works once. Share it only with your reception team.',
      doorOpen: 'Open guest book', doorNew: 'Make a new link', doorSure: 'Make a new guest book link? The old one stops working at once.', doorMissing: 'Scanning codes at the door is part of Celebration and Signature.'
    },
    order: {
      heading: 'Choose your package', lead: 'One payment. You can fill in everything first and pay when you are happy with it.',
      popular: 'Recommended', months: (n: number | null) => (n === null ? 'Online for good' : `Online until ${n} month${n === 1 ? '' : 's'} after the wedding`),
      photos: (n: number, mb: number) => `${n} photos, up to ${mb} MB each`, guests: (n: number | null) => (n === null ? 'Unlimited guests' : `Up to ${n} guests`),
      links: 'A locked link for every guest', wishes: 'Answers and wishes', door: 'Codes scanned at the door', noDoor: 'No codes at the door',
      missing: 'Still needed before you can order', problems: {
        names: 'Names of the couple', welcome: 'Greeting', event: 'Name, date and place of every event', map: 'A Google Maps or Waze link that works',
        gift: 'Bank, number and holder of every account', film: 'A film link that works', live: 'A livestream link that works'
      },
      go: (price: string) => `Order for ${price}`, note: 'We check your order and send the payment details on WhatsApp. The invitation goes online after your payment.',
      waiting: 'Your order is in', waitingText: 'Send us the message below and we reply with the payment details. You can keep changing texts, photos and guests in the meantime.',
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
      picture: 'Foto ini tidak bisa dibuka. Gunakan JPG atau PNG.',
      big: 'Ukuran foto ini terlalu besar.',
      upload: 'Foto gagal disimpan. Silakan coba lagi.',
      taken: 'Email ini sudah punya akun. Silakan masuk.',
      wrong: 'Email atau kata sandi salah.',
      expired: 'Tautan ini sudah kedaluwarsa atau sudah dipakai. Minta tautan baru kepada kami.'
    } as Record<string, string>,
    status: { draft: 'Draf', waiting: 'Menunggu pembayaran', live: 'Sudah terbit' },
    saved: 'Semua perubahan tersimpan',
    saving: 'Menyimpan…',
    unsaved: 'Belum tersimpan',
    retry: 'Coba lagi',
    tabs: { details: 'Isi undangan', guests: 'Tamu', order: 'Paket' },
    back: 'Semua undangan',
    preview: 'Lihat undangan',
    closePreview: 'Kembali mengisi',
    design: 'Desain',
    fromEnvelope: 'Putar dari sampul',
    insideOnly: 'Lihat isinya saja',
    previewNote: 'Berubah otomatis. “Nama Tamu” akan menjadi nama setiap tamu.',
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
      reply: ['Batas konfirmasi', 'Setelah hari ini tamu tidak bisa menjawab lagi']
    },
    couple: {
      bride: 'Mempelai wanita', groom: 'Mempelai pria', short: 'Nama panggilan', shortHint: 'Tampil besar di sampul',
      full: 'Nama lengkap dan gelar', parents: 'Orang tua', parentsExample: 'Putri dari Bapak … & Ibu …', photo: 'Foto'
    },
    events: {
      one: 'Acara', title: 'Nama acara', date: 'Tanggal', from: 'Mulai', to: 'Selesai', zone: 'Zona waktu',
      place: 'Tempat', address: 'Alamat', map: 'Tautan Google Maps', mapHint: 'Boleh kosong, kami carikan dari alamatnya', city: 'Kota di sampul', add: 'Tambah acara'
    },
    photos: {
      main: 'Foto utama', mainHint: 'Foto besar Anda berdua. Paling bagus foto tegak.',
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
      facts: 'Mengenal kami', question: 'Pertanyaan', questionExample: 'Siapa yang jatuh cinta duluan?', answer: 'Jawaban', addFact: 'Tambah pertanyaan'
    },
    dress: { text: 'Teks', textExample: 'Kami akan senang bila Anda mengenakan warna berikut.', colors: 'Warna', name: 'Nama warna', addColor: 'Tambah warna', note: 'Catatan kecil' },
    gifts: { text: 'Teks', bank: 'Bank atau dompet digital', number: 'Nomor rekening', name: 'Atas nama', add: 'Tambah rekening' },
    more: {
      film: 'Tautan film', filmHint: 'YouTube, Vimeo, Google Drive, Instagram, atau TikTok', live: 'Tautan siaran langsung', liveHint: 'YouTube, Instagram, TikTok, Facebook, Zoom, atau Google Meet',
      notes: 'Perlu diketahui', noteTitle: 'Judul', noteTitleExample: 'Parkir', noteText: 'Teks', addNote: 'Tambah catatan'
    },
    replyUntil: 'Hari terakhir konfirmasi',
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
      message: 'Pesan WhatsApp', messageHint: '{tamu} menjadi nama, {link} menjadi tautan tamu itu', messageNeeds: 'Biarkan {link} ada di pesan. Tanpa itu tamu tidak menerima undangannya.',
      download: 'Unduh daftar (CSV)', none: 'Belum ada tamu.', noMatch: 'Tidak ada tamu yang cocok.',
      totals: { sent: 'terkirim', opened: 'dibuka', coming: 'orang hadir', arrived: 'orang datang' },
      door: 'Buku tamu di pintu masuk', doorText: 'Buka tautan ini di ponsel penerima tamu untuk memindai kode. Setiap kode hanya berlaku sekali. Bagikan hanya kepada penerima tamu Anda.',
      doorOpen: 'Buka buku tamu', doorNew: 'Buat tautan baru', doorSure: 'Buat tautan buku tamu baru? Tautan lama langsung tidak berlaku.', doorMissing: 'Pindai kode di pintu masuk ada di paket Celebration dan Signature.'
    },
    order: {
      heading: 'Pilih paket Anda', lead: 'Sekali bayar. Isi semuanya dulu, bayar setelah Anda puas dengan hasilnya.',
      popular: 'Paling disarankan', months: (n: number | null) => (n === null ? 'Online selamanya' : `Online sampai ${n} bulan setelah acara`),
      photos: (n: number, mb: number) => `${n} foto, maksimal ${String(mb).replace('.', ',')} MB per foto`, guests: (n: number | null) => (n === null ? 'Tamu tanpa batas' : `Sampai ${n} tamu`),
      links: 'Tautan terkunci untuk setiap tamu', wishes: 'Konfirmasi kehadiran dan ucapan', door: 'Pindai kode di pintu masuk', noDoor: 'Tanpa kode di pintu masuk',
      missing: 'Yang masih perlu diisi sebelum memesan', problems: {
        names: 'Nama kedua mempelai', welcome: 'Salam pembuka', event: 'Nama, tanggal, dan tempat setiap acara', map: 'Tautan Google Maps atau Waze yang benar',
        gift: 'Bank, nomor, dan nama pemilik setiap rekening', film: 'Tautan film yang benar', live: 'Tautan siaran langsung yang benar'
      },
      go: (price: string) => `Pesan ${price}`, note: 'Kami memeriksa pesanan Anda dan mengirim cara pembayaran lewat WhatsApp. Undangan terbit setelah pembayaran diterima.',
      waiting: 'Pesanan Anda sudah masuk', waitingText: 'Kirim pesan di bawah ini, lalu kami balas dengan cara pembayarannya. Sambil menunggu, teks, foto, dan tamu masih bisa diubah.',
      send: 'Kirim pesanan lewat WhatsApp', code: 'Kode pesanan',
      message: (title: string, code: string, plan: string, price: string) => `Halo Vanaila, saya ingin membayar undangan pernikahan saya.\n\nUndangan: ${title}\nKode pesanan: ${code}\nPaket: ${plan} (${price})`,
      live: 'Undangan Anda sudah online', liveText: 'Kirim tautan masing-masing tamu dari tab Tamu.', toGuests: 'Ke daftar tamu',
      until: (day: string) => `Online sampai ${day}`, forever: 'Online tanpa batas waktu', upgrade: 'Perlu paket lebih besar? Tanya kami', upgradeMessage: (title: string, code: string) => `Halo Vanaila, saya ingin paket yang lebih besar untuk undangan ${title} (${code}).`,
      delete: 'Hapus undangan ini', deleteSure: 'Hapus undangan ini beserta semua foto dan tamunya? Ini tidak bisa dibatalkan.'
    }
  }
});

export type EditorCopy = (typeof editorCopy)['en'];

/** Ready-made texts. The invitation itself is in Indonesian. */
export const greetings = {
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
} as const;

export const firstEvent = { islamic: 'Akad Nikah', general: 'Pernikahan', christian: 'Pemberkatan Nikah' } as const;

/** What the couple sends to each guest; they can change it. */
export const whatsAppMessage = (couple: string) =>
  `Yth. {tamu},\n\nDengan hormat, kami mengundang Anda ke pernikahan kami.\nUndangan lengkap dan konfirmasi kehadiran ada di sini:\n{link}\n\nTautan ini khusus untuk Anda.\n\nTerima kasih,\n${couple}`;
