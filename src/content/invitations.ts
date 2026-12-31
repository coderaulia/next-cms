import { defineCopy } from '@/i18n/pageCopy';

/** The public page /wedding-invitations and the customer area /my-invitations. */
export const invitationsCopy = defineCopy({
  en: {
    seo: { title: 'Digital Wedding Invitations | Vanaila', description: 'Make your own wedding invitation website. Every guest gets a locked link with their name and number of seats. Fill it in first, pay when you like it.' },
    title: ['One wedding.', 'A link for every guest.'],
    lead: 'An online invitation where every guest’s name and number of seats are locked. Nobody can change the name and pass it on.',
    start: { heading: 'Start with your names', bride: 'Bride’s nickname', groom: 'Groom’s nickname', date: 'Wedding date', design: 'Design', go: 'Make my invitation', note: 'Free to fill in and preview. You pay only when you publish.' },
    example: 'Open an example', examplePhone: 'Example invitation: names of the couple between strings of jasmine', exampleInside: 'Example invitation: batik stars around the names of the couple', exampleReply: 'Example invitation: the couple and their parents',
    designsHeading: 'Six designs. Open each one.', designsText: 'You can switch at any time. Your texts, photos and guests stay.', designTry: 'Open', designPick: 'Use this design', designChosen: 'Chosen', designAlt: (name: string) => `Cover of the ${name} design`,
    designs: {
      melati: 'Strings of jasmine that your guest sweeps aside.', truntum: 'Indigo batik with the star that parents wear on the day.', mutiara: 'Ivory silk, strings of pearls and a champagne gold seal.', zamrud: 'Emerald velvet with fans of fine gold.', renda: 'Burgundy velvet, lace and a wax seal.', mawar: 'A dusty rose curtain, a moss green envelope and a cream seal.'
    },
    tour: {
      heading: 'Go through it as your guest.', text: 'From the message on WhatsApp to the code at the door. Tap a step, or do it yourself in the phone.',
      steps: [
        ['The message', 'Your guest gets their name, the date, the place and their own link.'],
        ['The cover', 'The link opens a cover with their name on it. They open it, and the music starts.'],
        ['The invitation', 'It scrolls by itself, with every animation. Touch it to scroll on your own, from the date and map to the gifts.'],
        ['The answer', 'They say how many are coming, up to the seats you gave them, and leave a wish.'],
        ['The code for the door', 'After a yes, they get their own QR code. With Celebration and Signature, it is scanned at the entrance.']
      ],
      open: 'Open the invitation', design: 'Design', frame: 'Example of an invitation', full: 'Open it full screen', note: 'The couples are made up. Your answer here is not kept.'
    },
    lockHeading: 'The guest list stays yours.', lockText: 'Most online invitations put the guest’s name in the address, so anyone can type another one. Ours holds a random code. The name and number of seats stay with us.',
    lockPoints: ['A changed address opens nothing', 'One answer per guest, never for more people than you invited', 'A link sent to the wrong person can be replaced', 'With Celebration and Signature, each code opens the door once'],
    lockNote: 'A guest can still forward their own link. It then keeps showing their name, and the seats do not grow.',
    insideHeading: 'What your guests see.',
    inside: [
      ['A cover to open', 'Every design opens in its own way, with your own song or one of six melodies.'],
      ['Date, place and countdown', 'With a map and a button that saves the date in their calendar.'],
      ['Photos and your story', 'Your gallery, a timeline of how you met, with or without photos, and small facts about you both.'],
      ['Answers and wishes', 'They say who is coming and leave you a message.'],
      ['Dress code and gifts', 'Colours to wear and an account number they can copy.'],
      ['Film and livestream', 'For family who cannot be there.'],
      ['Photobooth and polaroid', 'Guests make a picture with your names on it, on their own phone, and download it.'],
      ['Indonesian or English', 'Choose the language of the invitation and one of five letter styles.']
    ],
    album: (sizes: string, without: string) => `Guests can send their pictures to your album: ${sizes}. With ${without}, they make and download them only.`,
    albumSize: (photos: number, plan: string) => `${photos} photos with ${plan}`,
    stepsHeading: 'Ready in four steps.',
    steps: [
      ['Fill it in', 'Create an account, then add names, date and photos. You see the result on a phone while you type.'],
      ['Choose a package', 'Order when you are happy with it.'],
      ['Pay', 'You see how to pay after ordering. We publish your invitation after payment.'],
      ['Send it', 'One tap opens WhatsApp with the guest’s name and link already written.']
    ],
    plansHeading: 'One payment. No subscription.', plansCta: 'Start for free',
    faqHeading: 'Good to know.',
    faq: [
      ['Can I try it before paying?', 'Yes. You can fill in everything and see the full invitation. Guests can open it once you have paid and we have published it.'],
      ['Can I change it after it is published?', 'Texts, photos, times, places and guests: yes, at any time. The names of the couple and the dates are fixed, because one payment is for one wedding.'],
      ['Can one invitation be for a whole family?', 'Yes. You set the number of people per link, from 1 to 20.'],
      ['Which language is the invitation in?', 'Indonesian or English, you choose. What you type yourself stays as you wrote it.'],
      ['Can we use our own song?', 'Yes. Upload one MP3 that you may use. Or choose one of six melodies, or no music.'],
      ['Can you set it up for me?', 'Yes. Send us your details on WhatsApp and we will tell you what we need.']
    ],
    closing: 'Your guests are waiting for the date.', ask: 'Ask us on WhatsApp', askMessage: 'Hello Vanaila, I have a question about the wedding invitations.',
    account: {
      heading: 'My invitations', register: 'Create your account', registerText: 'So your invitation is saved and only you can change it.', login: 'Log in',
      name: 'Your name', email: 'Email', phone: 'WhatsApp number', phoneHint: 'We reach you here about your order', password: 'Password', passwordHint: 'At least 8 characters',
      create: 'Create account', busy: 'One moment…', toLogin: 'I already have an account', toRegister: 'I am new here', forgot: 'Forgot your password?',
      forgotText: 'Fill in the email of your account. We send you a link to choose a new password.', forgotGo: 'Send the link', forgotBack: 'Back to log in',
      forgotSent: 'If this email has an account, we have sent a link. It works for one hour. Check the spam folder too.',
      forgotNoMail: 'We cannot send email right now. Ask us for a link on WhatsApp.', forgotWhatsApp: 'Ask on WhatsApp instead',
      forgotMessage: 'Hello Vanaila, I forgot the password of my invitation account. My email: ',
      deleteAccount: 'Delete my account', deleteText: 'This deletes your account, invitations, guest lists and photos for good. Links you sent to guests stop working, also those of a paid invitation.', deleteGo: 'Delete everything', deleteKeep: 'Keep my account', deleteWrong: 'The password is not right.',
      fields: 'Check your name, email and WhatsApp number. The password needs at least 8 characters.',
      reset: 'Choose a new password', resetGo: 'Save password', logout: 'Log out', hello: (name: string) => `Hello, ${name}`,
      create2: 'Make an invitation', none: 'You have no invitation yet.', guests: (n: number) => `${n} guest${n === 1 ? '' : 's'}`
    }
  },
  id: {
    seo: { title: 'Undangan Pernikahan Digital | Vanaila', description: 'Buat website undangan pernikahan Anda sendiri. Setiap tamu mendapat tautan terkunci dengan nama dan jumlah kursinya. Isi dulu, bayar setelah cocok.' },
    title: ['Satu pernikahan.', 'Satu tautan per tamu.'],
    lead: 'Undangan online dengan nama dan jumlah kursi yang terkunci untuk setiap tamu. Tidak ada yang bisa mengganti nama lalu meneruskannya.',
    start: { heading: 'Mulai dari nama Anda berdua', bride: 'Panggilan mempelai wanita', groom: 'Panggilan mempelai pria', date: 'Tanggal pernikahan', design: 'Desain', go: 'Buat undangan saya', note: 'Gratis mengisi dan melihat hasilnya. Bayar hanya saat diterbitkan.' },
    example: 'Buka contoh', examplePhone: 'Contoh undangan: nama mempelai di antara untaian melati', exampleInside: 'Contoh undangan: bintang batik mengelilingi nama mempelai', exampleReply: 'Contoh undangan: kedua mempelai dan orang tuanya',
    designsHeading: 'Enam desain. Coba buka satu per satu.', designsText: 'Desain bisa diganti kapan saja. Teks, foto, dan daftar tamu Anda tetap tersimpan.', designTry: 'Buka', designPick: 'Pakai desain ini', designChosen: 'Dipilih', designAlt: (name: string) => `Sampul desain ${name}`,
    designs: {
      melati: 'Untaian melati yang disibak tamu Anda.', truntum: 'Batik nila dengan motif yang dikenakan orang tua di hari pernikahan.', mutiara: 'Sutra gading, untaian mutiara, dan segel emas sampanye.', zamrud: 'Beludru hijau zamrud dengan hiasan kipas emas yang halus.', renda: 'Beludru merah anggur, renda, dan segel lilin.', mawar: 'Tirai merah muda lembut, amplop hijau lumut, dan segel krem.'
    },
    tour: {
      heading: 'Coba sebagai tamu Anda.', text: 'Dari pesan WhatsApp sampai kode di pintu masuk. Ketuk satu langkah, atau jalani sendiri di layar ponsel.',
      steps: [
        ['Pesan undangan', 'Tamu menerima namanya, tanggal, tempat, dan tautannya sendiri.'],
        ['Sampul', 'Tautan membuka sampul bertuliskan nama tamu. Setelah dibuka, musik mulai terdengar.'],
        ['Isi undangan', 'Bergulir sendiri lengkap dengan animasinya. Sentuh untuk menggulir sendiri, dari tanggal dan peta sampai tanda kasih.'],
        ['Konfirmasi', 'Tamu mengisi jumlah yang hadir, paling banyak sesuai kursinya, dan menulis ucapan.'],
        ['Kode di pintu masuk', 'Setelah menjawab hadir, tamu mendapat kode QR sendiri. Di paket Celebration dan Signature, kode ini dipindai di pintu masuk.']
      ],
      open: 'Buka undangan', design: 'Desain', frame: 'Contoh undangan', full: 'Buka satu layar penuh', note: 'Semua pasangan ini rekaan. Jawaban Anda di sini tidak disimpan.'
    },
    lockHeading: 'Daftar tamu tetap di tangan Anda.', lockText: 'Banyak undangan online menaruh nama tamu di alamat tautannya, jadi siapa pun bisa mengetik nama lain. Tautan kami hanya berisi kode acak. Nama dan jumlah kursi tersimpan di sistem kami.',
    lockPoints: ['Alamat yang diubah tidak membuka apa pun', 'Satu jawaban per tamu, tidak bisa melebihi jumlah yang Anda undang', 'Tautan yang salah kirim bisa diganti', 'Di paket Celebration dan Signature, setiap kode hanya bisa masuk sekali'],
    lockNote: 'Tamu tetap bisa meneruskan tautannya sendiri. Namanya tetap nama tamu itu, dan jumlah kursinya tidak bertambah.',
    insideHeading: 'Yang dilihat tamu Anda.',
    inside: [
      ['Sampul yang dibuka', 'Setiap desain punya cara membuka sendiri, diiringi lagu Anda atau salah satu dari enam melodi.'],
      ['Tanggal, tempat, dan hitung mundur', 'Lengkap dengan peta dan tombol simpan ke kalender.'],
      ['Foto dan kisah Anda', 'Galeri, linimasa kisah Anda dengan atau tanpa foto, dan hal kecil tentang Anda berdua.'],
      ['Konfirmasi dan ucapan', 'Tamu mengabari siapa yang hadir dan meninggalkan pesan.'],
      ['Busana dan tanda kasih', 'Warna pakaian dan nomor rekening yang bisa disalin.'],
      ['Film dan siaran langsung', 'Untuk keluarga yang tidak bisa hadir.'],
      ['Photobooth dan polaroid', 'Tamu membuat foto berbingkai nama Anda berdua di ponselnya sendiri, lalu mengunduhnya.'],
      ['Indonesia atau Inggris', 'Pilih bahasa undangan dan satu dari lima gaya huruf.']
    ],
    album: (sizes: string, without: string) => `Tamu juga bisa mengirim fotonya ke album Anda: ${sizes}. Di paket ${without}, tamu hanya membuat dan mengunduhnya.`,
    albumSize: (photos: number, plan: string) => `${photos} foto di ${plan}`,
    stepsHeading: 'Siap dalam empat langkah.',
    steps: [
      ['Isi undangan', 'Buat akun, lalu masukkan nama, tanggal, dan foto. Hasilnya langsung terlihat di layar ponsel.'],
      ['Pilih paket', 'Pesan setelah Anda cocok dengan hasilnya.'],
      ['Bayar', 'Cara pembayaran tampil setelah Anda memesan. Undangan kami terbitkan setelah dibayar.'],
      ['Kirim', 'Sekali ketuk, WhatsApp terbuka dengan nama dan tautan tamu yang sudah tertulis.']
    ],
    plansHeading: 'Sekali bayar. Tanpa langganan.', plansCta: 'Mulai gratis',
    faqHeading: 'Yang sering ditanyakan.',
    faq: [
      ['Bisa dicoba dulu sebelum bayar?', 'Bisa. Anda dapat mengisi semuanya dan melihat undangan lengkapnya. Tamu baru bisa membukanya setelah Anda membayar dan kami menerbitkannya.'],
      ['Bisa diubah setelah terbit?', 'Teks, foto, jam, tempat, dan tamu bisa diubah kapan saja. Nama mempelai dan tanggal tidak bisa, karena satu pembayaran untuk satu pernikahan.'],
      ['Bisa satu undangan untuk satu keluarga?', 'Bisa. Anda menentukan jumlah orang di setiap tautan, dari 1 sampai 20.'],
      ['Undangannya berbahasa apa?', 'Indonesia atau Inggris, Anda yang memilih. Yang Anda tulis sendiri tetap seperti aslinya.'],
      ['Bisa memakai lagu sendiri?', 'Bisa. Unggah satu MP3 yang boleh Anda pakai. Atau pilih salah satu dari enam melodi, atau tanpa musik.'],
      ['Bisa dibantu mengisinya?', 'Bisa. Kirim data Anda lewat WhatsApp, lalu kami beri tahu apa saja yang diperlukan.']
    ],
    closing: 'Tamu Anda menunggu tanggalnya.', ask: 'Tanya lewat WhatsApp', askMessage: 'Halo Vanaila, saya ingin bertanya tentang undangan pernikahan.',
    account: {
      heading: 'Undangan saya', register: 'Buat akun Anda', registerText: 'Supaya undangan Anda tersimpan dan hanya Anda yang bisa mengubahnya.', login: 'Masuk',
      name: 'Nama Anda', email: 'Email', phone: 'Nomor WhatsApp', phoneHint: 'Kami menghubungi Anda di sini tentang pesanan', password: 'Kata sandi', passwordHint: 'Minimal 8 karakter',
      create: 'Buat akun', busy: 'Sebentar…', toLogin: 'Saya sudah punya akun', toRegister: 'Saya baru di sini', forgot: 'Lupa kata sandi?',
      forgotText: 'Isi email akun Anda. Kami kirim tautan untuk membuat kata sandi baru.', forgotGo: 'Kirim tautan', forgotBack: 'Kembali ke halaman masuk',
      forgotSent: 'Jika email ini punya akun, tautannya sudah kami kirim. Berlaku satu jam. Periksa juga folder spam.',
      forgotNoMail: 'Saat ini kami belum bisa mengirim email. Minta tautan kepada kami lewat WhatsApp.', forgotWhatsApp: 'Minta lewat WhatsApp saja',
      forgotMessage: 'Halo Vanaila, saya lupa kata sandi akun undangan saya. Email saya: ',
      deleteAccount: 'Hapus akun saya', deleteText: 'Akun, undangan, daftar tamu, dan foto Anda dihapus selamanya. Tautan yang sudah dikirim ke tamu tidak berlaku lagi, termasuk untuk undangan yang sudah dibayar.', deleteGo: 'Hapus semuanya', deleteKeep: 'Batal', deleteWrong: 'Kata sandinya salah.',
      fields: 'Periksa nama, email, dan nomor WhatsApp Anda. Kata sandi minimal 8 karakter.',
      reset: 'Buat kata sandi baru', resetGo: 'Simpan kata sandi', logout: 'Keluar', hello: (name: string) => `Halo, ${name}`,
      create2: 'Buat undangan', none: 'Anda belum punya undangan.', guests: (n: number) => `${n} tamu`
    }
  }
});

/** What someone typed on the public page, kept in their browser until they have an account. */
export const startKey = 'vanaila-invitation-start';
