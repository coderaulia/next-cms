import type { BlogPost } from '@/features/cms/types';

type PostWords = { title: string; excerpt: string; metaTitle: string; metaDescription: string; content: string };

/**
 * Indonesian versions of blog posts, by the address of the English post. The post itself (date, picture, topics) stays in
 * the CMS; a post that is not in this list stays English under /id. Only write figures that have a source.
 * A post written only in Indonesian is not listed here: see isIndonesianPost below.
 */
const postsId: Record<string, PostWords> = {
  'marketplace-fees-vs-your-own-shop': {
    title: 'Biaya Admin Marketplace vs Toko Online Sendiri di 2026',
    excerpt:
      'Batas komisi TikTok Shop Tokopedia berubah dua kali di 2026. Begini cara menghitung potongan yang sebenarnya, dan kapan toko online sendiri mulai masuk akal.',
    metaTitle: 'Biaya Admin Marketplace vs Toko Online Sendiri 2026',
    metaDescription:
      'Batas komisi TikTok Shop Tokopedia berubah dua kali di 2026. Hitung potongan marketplace yang sebenarnya dan kapan toko online sendiri lebih untung.',
    content: `Anda menjual sepatu seharga Rp500.000. Pembeli membayar Rp500.000. Yang masuk ke rekening Anda bukan Rp500.000.

Kebanyakan penjual sudah tahu ini. Yang jarang diketahui adalah angka pastinya, karena biaya marketplace terus berubah. Ini yang berubah di 2026, cara menghitung angka Anda sendiri, dan kapan toko milik sendiri mulai masuk akal.

## Biayanya berubah dua kali dalam empat bulan

TikTok Shop Tokopedia mengenakan "komisi dinamis" untuk setiap pesanan yang terkirim. Pada 18 Mei 2026 batas maksimalnya naik dari Rp40.000 menjadi Rp650.000 per barang. Pada 16 September turun lagi menjadi Rp60.000, [menurut Katadata](https://katadata.co.id/digital/e-commerce/6aab834bb86d3/biaya-admin-tiktok-shop-tokopedia-turun-jadi-maksimal-rp60-ribu-ini-hitungannya).

Batas maksimal hanya terasa untuk barang mahal. Untuk barang lain, yang menentukan adalah persentasenya: 8% untuk sepatu, tas, dan baju, 7% untuk kecantikan, 6,5% untuk makanan dan minuman, 3% untuk ponsel dan elektronik. Itu tarif bulan September 2026, jadi cek akun penjual Anda untuk tarif hari ini.

Untuk sepatu Rp500.000 tadi, 8% berarti Rp40.000. Kalau pembeli mengembalikannya setelah diterima, Rp40.000 itu tidak kembali ke Anda.

Dan itu baru satu jenis biaya. Marketplace juga bisa mengenakan biaya layanan dan biaya proses pesanan, dan di beberapa kategori komisinya saja [sudah di atas 10%](https://katadata.co.id/digital/e-commerce/6ab9ece71863d/komisi-marketplace-makin-mahal-umkm-mulai-kembangkan-toko-online-sendiri).

## Hitung angka Anda dalam sepuluh menit

Jangan menebak dari tabel biaya. Pakai uang yang benar-benar Anda terima:

- Buka laporan penjualan bulan lalu di akun penjual Anda.
- Jumlahkan yang dibayar pembeli untuk produk Anda.
- Jumlahkan yang masuk ke rekening.
- Kurangi, lalu bagi selisihnya dengan angka pertama.

Masukkan juga biaya iklan dan voucher supaya toko Anda tetap terlihat. Persentase itulah biaya marketplace yang sebenarnya.

Sekarang ubah ke rupiah. Kalau Anda menjual 200 pasang sepatu itu dalam sebulan, komisi 8% saja sudah Rp8 juta sebulan.

## Apa yang Anda dapat dari biaya itu

Biaya itu tidak sia-sia. Marketplace mendatangkan pembeli yang belum pernah mendengar nama Anda, mengurus pembayaran, dan membuat orang asing merasa aman. Untuk pesanan pertama, itu layak dibayar.

Yang sulit dibenarkan adalah pesanan kelima dari orang yang sama. Dia sudah kenal Anda dan kembali karena Anda, tapi Anda tetap membayar untuk bertemu dengannya lagi. Anda juga tidak mendapat datanya dalam bentuk yang bisa dipakai, jadi Anda tidak bisa mengabarkan produk berikutnya sendiri.

## Pakai dua-duanya

Anda tidak harus keluar dari marketplace. Merek lokal seperti Erigo, Scarlett, dan Buttonscarves membangun toko sendiri di samping marketplace, bukan sebagai penggantinya. Toko yang lebih kecil bisa membagi tugas dengan cara yang sama:

- **Marketplace:** tempat pembeli baru menemukan Anda.
- **Toko sendiri:** tempat pelanggan lama memesan lagi, dengan alasan yang jelas, misalnya paket hemat atau harga anggota.
- **Penghubungnya:** kemasan, bio Instagram, dan balasan WhatsApp Anda mengarah ke alamat Anda sendiri.

Cek aturan tiap marketplace sebelum menaruh apa pun di dalam paket. Ada yang membatasi cara mengarahkan pembeli ke tempat lain.

## Toko sendiri juga ada biayanya

Bandingkan dengan adil. Toko sendiri butuh domain dan hosting, dan penyedia pembayaran memotong biaya di setiap transaksi. Biaya terbesarnya adalah perhatian: tidak ada orang yang kebetulan lewat di depan toko Anda, jadi Anda yang harus mengajak mereka datang.

Karena itu toko sendiri paling cocok kalau Anda sudah punya pelanggan yang kembali. Kalau sebagian besar pesanan Anda datang dari orang yang pernah membeli, hitung angkanya minggu ini. Kalau hampir semua pembeli Anda baru, tetaplah di tempat yang ramai dan kumpulkan pelanggan tetap dulu.

## Kalau Anda sudah siap

Kami membuat [toko online](/id/secure-online-shops) mulai Rp3,5 juta. Anda melihat harga penuhnya sebelum kami mulai, dan tokonya milik Anda. Kalau angka Anda menunjukkan masih terlalu dini, kami akan bilang begitu.`
  },

  'cost-of-not-having-a-website-2026': {
    title: 'Bisnis Anda Belum Punya Website? Ini yang Hilang',
    excerpt:
      'Instagram saja tidak cukup saat orang mencari nama Anda di Google. Ini yang hilang tanpa website, dan empat halaman yang cukup untuk memulai.',
    metaTitle: 'Kenapa Bisnis Butuh Website? Ini yang Hilang Tanpanya',
    metaDescription:
      'Punya Instagram saja tidak cukup saat orang mencari bisnis Anda di Google. Ini yang hilang tanpa website dan empat halaman yang cukup untuk memulai.',
    content: `Kami masih sering bertemu pemilik usaha yang bilang, "Saya tidak butuh website, sudah ada Instagram."

Instagram memang penting. Tapi akun media sosial itu seperti menyewa tempat, sedangkan website adalah milik Anda. Bedanya terasa saat jangkauan Anda tiba-tiba turun, atau saat akun Anda terkunci di musim paling ramai, dengan semua percakapan pelanggan ada di dalamnya.

## Yang hilang tanpa website

### Kepercayaan

Sebelum membeli, banyak orang mencari nama usaha Anda di Google. Kalau yang muncul hanya kosong, tanpa alamat, tanpa layanan, tanpa harga, mereka tidak punya alasan untuk memilih Anda dibanding usaha lain yang bisa ditemukan. Untuk pembeli dari perusahaan, website sering jadi hal pertama yang dicek.

### Orang yang sedang mencari

Ada orang yang mengetik "jasa pembuatan website Bogor", "katering pernikahan terdekat", atau "servis AC Bandung". Mereka sudah punya kebutuhan. Tanpa website, Anda sulit muncul di pencarian seperti itu, dan mereka pergi ke yang muncul.

### Kendali atas mereknya

Di media sosial Anda mengikuti aturan orang lain. Di website, Anda yang menentukan isi, tampilan, dan langkah pelanggan dari halaman pertama sampai menghubungi Anda.

### Pesan yang tercatat

Formulir dan tombol WhatsApp di website bekerja juga saat Anda tidur. DM mudah tertimbun, dan tidak ada catatan siapa yang belum dibalas.

## Hitung sendiri

Tidak perlu percaya angka orang lain. Pakai angka Anda:

- Berapa nilai satu pelanggan baru?
- Berapa pertanyaan yang biasanya jadi pesanan?
- Berapa pelanggan tambahan yang Anda butuhkan supaya biaya website kembali?

Contohnya, kalau satu pekerjaan bernilai Rp1,5 juta, landing page seharga Rp1,5 juta kembali dengan satu pelanggan tambahan. Kalau satu pesanan Anda Rp50.000, hitungannya berbeda, dan mungkin Anda perlu menunggu dulu.

## "Tapi saya tidak punya waktu mengurusnya"

Website yang dibuat dengan baik tidak minta perhatian setiap hari. Yang perlu ada: hosting yang cepat, cara mengubah isi yang Anda mengerti, cadangan data, dan pembaruan rutin.

Cerita website yang merepotkan biasanya berawal dari cara membuatnya: terlalu banyak plugin, tidak pernah diperbarui, dan tidak ada cadangan.

## Empat halaman sudah cukup

Anda tidak butuh 20 halaman. Mulai dari ini:

- **Beranda:** apa yang Anda lakukan, untuk siapa, dan satu ajakan yang jelas.
- **Layanan:** penjelasan sederhana dengan kisaran harga.
- **Tentang:** cerita Anda dan orang di baliknya.
- **Kontak:** WhatsApp, email, dan peta yang semuanya berfungsi.

Portofolio, blog, atau toko bisa menyusul setelah empat halaman ini berjalan.

## Mulai dari yang kecil

Kalau Anda mulai dari nol, [website seperti ini yang pertama kami buat](/id/website-development): cepat, enak dibuka di ponsel, dan mengarah ke satu tujuan, yaitu orang menghubungi Anda. Landing page mulai Rp1,5 juta, dan harga pastinya Anda terima sebelum pekerjaan dimulai.`
  },

  'professional-business-email-vs-gmail': {
    title: 'Email Bisnis dengan Domain Sendiri vs Gmail Gratis',
    excerpt:
      'Penawaran Anda rapi, tapi dikirim dari alamat Gmail gratis. Ini arti nama@bisnisanda.com bagi penerima, kenapa email bisa masuk spam, dan cara pindahnya.',
    metaTitle: 'Email Bisnis Domain Sendiri vs Gmail: Mana Lebih Baik?',
    metaDescription:
      'Kenapa email nama@bisnisanda.com lebih dipercaya daripada Gmail gratis, apa itu SPF, DKIM, dan DMARC, serta cara pindah tanpa kehilangan email lama.',
    content: `Penawaran Anda rapi. Harganya pas. Lalu email itu datang dari **budiusaha88@gmail.com**.

Adil atau tidak, penerima langsung punya kesan: usaha kecil, mungkin sampingan. Untuk pelanggan perusahaan, alamat seperti itu juga lebih sulit dibedakan dari penipu yang memakai nama orang lain.

## Apa arti email dengan domain sendiri

- **Serius.** Anda punya domain, dan Anda berencana tetap ada.
- **Resmi.** Siapa pun bisa membuat Gmail dalam satu menit. Alamat nama@bisnisanda.com hanya bisa dibuat oleh pemilik domainnya.
- **Rapi.** sales@, admin@, dan keuangan@ membuat pesan masuk ke orang yang tepat, juga saat tim Anda baru tiga orang.
- **Senada dengan website.** Domain di email sama dengan [domain di website](/id/website-development). Satu nama di mana pun pelanggan melihat Anda.

## Bagian yang tidak terlihat: masuk kotak masuk atau spam

Penyedia email memutuskan ke mana pesan Anda masuk, salah satunya dari tiga catatan di domain Anda:

- **SPF** menyebut server mana yang boleh mengirim email atas nama domain Anda.
- **DKIM** memberi tanda tangan digital di setiap pesan, sebagai bukti isinya tidak diubah.
- **DMARC** memberi tahu penerima apa yang harus dilakukan kalau dua pemeriksaan tadi gagal.

Tanpa ketiganya, tagihan dan penawaran Anda lebih mudah masuk spam. Orang lain juga lebih mudah mengirim email palsu atas nama domain Anda.

Dengan Gmail gratis, Anda tidak bisa mengatur hal ini untuk nama usaha Anda sendiri. Dengan domain sendiri, bisa.

## "Tapi pindahnya pasti repot"

**"Email lama saya hilang."** Tidak. Email lama bisa dipindahkan ke kotak surat yang baru.

**"Orang sudah tahu alamat lama saya."** Teruskan email dari alamat lama ke yang baru, lalu balas dari alamat baru. Lama-lama semua orang ikut pindah.

**"Susah mengurusnya."** Pengaturan awalnya memang teknis: verifikasi domain dan catatan DNS. Setelah itu, Anda memakai Gmail atau Outlook seperti biasa.

## Yang Anda butuhkan

- **Domain sendiri.** Belum punya? [Cek dulu apakah namanya masih tersedia](/id/official-business-email).
- **Layanan email,** misalnya Google Workspace atau Microsoft 365. Biayanya dihitung per pengguna per bulan dan dibayar langsung ke penyedianya.
- **SPF, DKIM, dan DMARC** yang diatur dan dicek.
- **Alamat bersama** seperti halo@, ditambah satu alamat untuk tiap orang.

## Mau kami yang urus?

[Jasa setup email bisnis kami](/id/official-business-email) mulai Rp1,5 juta. Kami mengatur domain, catatan DNS, dan akun tim Anda, lalu mengirim email uji coba untuk memastikan pesan Anda sampai.`
  },

  'hris-saves-growing-teams-time': {
    title: 'Kapan HR Harus Berhenti Pakai Spreadsheet?',
    excerpt:
      'Spreadsheet cukup saat tim masih delapan orang. Ini tanda HR sudah butuh sistem, apa yang berubah dengan HRIS, dan cara memilih yang cocok.',
    metaTitle: 'Kapan HR Harus Berhenti Pakai Spreadsheet? | HRIS',
    metaDescription:
      'Tanda tim HR sudah butuh HRIS: penilaian dirakit manual, KPI tersebar, dan masa percobaan terlewat. Ini yang berubah dan cara memilih aplikasi HR.',
    content: `Hampir semua perusahaan memulai HR dengan spreadsheet, dan itu berjalan baik. Untuk delapan orang, satu folder dan satu grup WhatsApp memang cukup.

Lalu tim bertambah. Ada tiga versi file yang sama, penilaian tertunda, dokumen tersebar, dan satu orang yang paling bisa diandalkan menghabiskan harinya untuk mencari data yang seharusnya sudah ada.

## Di mana waktunya habis

- **Penilaian kinerja dirakit manual.** Menagih formulir ke manajer, menggabungkan file, lalu membandingkannya dengan periode lalu. Setiap periode, dari awal lagi.
- **KPI tersebar.** Tiap bagian mencatat dengan caranya sendiri, sehingga angkanya tidak bisa dibandingkan.
- **Permintaan surat.** Surat keterangan kerja, salinan kontrak, dan surat lain datang kapan saja dan memotong pekerjaan.
- **Tanggal penting diingat di kepala.** Masa percobaan dan kontrak habis tanpa ada yang mengingatkan. Untuk karyawan dengan masa percobaan, keputusan yang terlambat bisa berakibat hukum.
- **Orientasi karyawan selalu mulai dari nol.** Minggu pertama karyawan baru tergantung siapa yang kebetulan ingat.

Coba catat selama satu minggu: berapa jam yang habis untuk lima hal ini? Angka itu lebih berguna daripada angka dari brosur mana pun.

## Apa yang berubah dengan HRIS

HRIS menyimpan data karyawan di satu tempat dan menjalankan proses di sekitarnya:

- **Penilaian punya satu format,** dengan riwayat setiap periode.
- **KPI ada di satu tempat.** Manajer melihat timnya, pimpinan melihat semuanya, karyawan melihat miliknya sendiri.
- **Surat dibuat dari template,** dengan data yang sudah ada di sistem.
- **Masa percobaan punya nilai dan keputusan yang tercatat,** bukan ingatan seseorang.
- **Satu sumber data.** Tidak ada lagi pertanyaan "file yang terbaru yang mana?", dan akses diatur sesuai peran.

## Cara memilih

Tanyakan ini sebelum membeli:

- **Cocok dengan cara menilai Anda?** Struktur KPI dan jadwal penilaian Anda, bukan template yang tidak pas untuk siapa pun.
- **Harganya masuk akal saat tim bertambah?** Hitung biaya per karyawan untuk jumlah orang tahun depan, bukan hari ini.
- **Mengerti aturan di Indonesia?** Masa percobaan, PKWT, PKWTT, dan surat yang biasa diminta karyawan.
- **Apakah manajer mau memakainya?** Sistem yang menyusahkan akan ditinggalkan, dan Anda kembali ke spreadsheet.

Kalau kebutuhan utama Anda gaji dan absensi, cari sistem yang memang kuat di sana. Kalau yang membuat Anda lelah adalah penilaian, KPI, dan surat, lanjutkan membaca.

## Kenapa kami membuat sendiri

Pendiri kami bekerja di bidang HR dan mengalami masalah ini langsung. Karena itu kami membuat [Vanaila HRIS](/id/hris): KPI, penilaian, masa percobaan, dan surat HR dalam satu data, mulai Rp5 juta, bayar sekali.

Kalau kebutuhan Anda tidak cocok dengan sistem yang sudah jadi, kami juga membuat [aplikasi internal sesuai cara kerja Anda](/id/custom-business-tools).`
  },

  'local-seo-indonesia-starter-guide': {
    title: 'SEO Lokal: Cara Bisnis Anda Muncul di Google dan Google Maps',
    excerpt:
      'Orang yang mencari "servis AC Bogor" sedang butuh sekarang. Panduan memulai SEO lokal: Profil Bisnis Google, ulasan, kata kunci, dan website.',
    metaTitle: 'SEO Lokal: Cara Muncul di Google dan Google Maps',
    metaDescription:
      'Panduan SEO lokal untuk UMKM: lengkapi Profil Bisnis Google, minta ulasan, pakai kata yang dicari pelanggan, dan siapkan website. Dengan rencana 30 hari.',
    content: `Orang yang mengetik "servis AC Bogor" atau "katering pernikahan Bandung" tidak sedang iseng. Mereka punya kebutuhan, lokasi, dan sering kali butuh hari ini.

SEO lokal adalah cara supaya bisnis Anda yang muncul saat itu. Sebagian besar bisa Anda kerjakan sendiri, tanpa biaya.

## 1. Profil Bisnis Google

Profil Bisnis Google adalah kotak berisi peta, foto, jam buka, dan ulasan. Untuk pencarian lokal, orang sering melihat ini sebelum membuka website.

- **Klaim dan verifikasi.** Kalau profilnya sudah ada tapi belum diklaim, orang lain bisa menyarankan perubahan.
- **Isi semuanya.** Kategori, wilayah layanan, jam buka, telepon, website, dan layanan dengan harganya.
- **Pasang foto asli.** Tempat Anda, tim Anda, dan hasil kerja Anda.
- **Perbarui.** Jam buka saat libur, promo, dan pekerjaan terbaru.

## 2. Ulasan

Google menyebut [relevansi, jarak, dan seberapa dikenal](https://support.google.com/business/answer/7091) sebagai penentu urutan hasil lokal, dan jumlah serta nilai ulasan ikut dihitung.

- **Minta di saat yang tepat,** yaitu tepat setelah pekerjaan selesai dan pelanggan puas. Kirim tautan ulasannya lewat WhatsApp.
- **Balas semuanya.** Ucapkan terima kasih untuk yang baik, dan jawab yang buruk dengan tenang. Calon pelanggan membaca jawaban Anda.
- **Jangan pernah membeli ulasan.** Itu melanggar aturan Google, dan pembaca biasanya bisa merasakannya.

## 3. Pakai kata yang dipakai pelanggan

Pelanggan jarang memakai istilah industri. Mereka mengetik "jasa pembuatan website", "harga katering per porsi", atau "servis AC terdekat", sering dengan nama kota.

- Buat satu halaman untuk tiap layanan utama, dengan judul seperti cara orang mencarinya.
- Tulis kota dan wilayah layanan Anda di judul dan isi halaman, bukan hanya di dalam gambar.
- Jawab pertanyaan yang benar-benar ditanyakan, termasuk harganya.

## 4. Siapkan website Anda

- **Cepat dan nyaman di ponsel.** Coba buka sendiri dengan data seluler, bukan Wi-Fi kantor.
- **Nama, alamat, dan telepon yang sama** dengan Profil Bisnis Google.
- **Data terstruktur** yang memberi tahu Google jenis usaha, alamat, dan layanan Anda.
- **Halaman kontak yang berfungsi.** Tombol WhatsApp, email, dan peta.

Kalau website Anda lambat atau sulit dibaca di ponsel, [perbaiki itu dulu](/id/website-development).

## Bagaimana dengan jawaban AI di Google?

Tidak ada trik khusus. Menurut [panduan Google](https://developers.google.com/search/docs/appearance/ai-features), halaman Anda cukup terindeks dan boleh ditampilkan dengan cuplikan. Yang membantu tetap sama: isi yang asli dan berguna, foto dan video sendiri, serta Profil Bisnis yang lengkap.

## Rencana 30 hari

- **Minggu 1:** klaim dan lengkapi Profil Bisnis Google.
- **Minggu 2:** kirim permintaan ulasan ke pelanggan yang puas, dan balas ulasan yang sudah ada.
- **Minggu 3:** tulis ulang halaman layanan utama dengan kata yang dicari pelanggan, termasuk nama kota.
- **Minggu 4:** tambah foto, tulis satu halaman tanya jawab, dan cek nama, alamat, serta telepon Anda di semua tempat.

Anda tidak butuh kontrak bulanan untuk memulai. Anda butuh rutin melakukannya.

Mau bagian website-nya kami yang urus? [Ceritakan bisnis Anda](/id/contact), dan Anda menerima harga pasti sebelum kami mulai.`
  },

  'whatsapp-chaos-to-sales-pipeline': {
    title: 'Chat WhatsApp Menumpuk? Begini Cara Mengatur Prospek',
    excerpt:
      'Prospek yang tertimbun di WhatsApp tidak akan menghubungi lagi sendiri. Tiga tahap dari chat berantakan ke penjualan yang teratur, mulai dari yang gratis.',
    metaTitle: 'Cara Mengatur Prospek dari Chat WhatsApp yang Menumpuk',
    metaDescription:
      'Prospek tertimbun di chat WhatsApp? Tiga tahap merapikannya: label di WhatsApp Business, CRM sederhana, lalu sistem yang dibuat sesuai cara jualan Anda.',
    content: `Untuk banyak usaha di Indonesia, WhatsApp adalah tempat jualan. Pertanyaan masuk di sana, tawar-menawar di sana, dan pesanan jadi di sana.

Di sana juga prospek hilang. Coba gulir WhatsApp bisnis Anda sekarang. Kemungkinan ada yang meminta harga dan belum dijawab, ada yang bilang "saya pikir dulu ya" dan tidak pernah dihubungi lagi, dan ada yang tertimbun di bawah notifikasi grup.

## Kenapa chat saja tidak cukup

WhatsApp dibuat untuk mengobrol, bukan untuk mengingat. Yang tidak ada di sana:

- **Status.** Mana yang masih terbuka, mana yang sudah jadi, dan siapa yang sedang menunggu jawaban Anda?
- **Pengingat.** Menghubungi lagi untuk kedua dan ketiga kalinya bergantung pada ingatan seseorang.
- **Serah terima.** Semua percakapan ada di satu ponsel. Kalau orangnya sakit atau keluar, prospeknya ikut hilang.
- **Angka.** Berapa pertanyaan bulan ini? Berapa yang jadi? Tanpa catatan, tidak ada yang tahu.

## Tahap 1: rapikan di WhatsApp (gratis, mulai hari ini)

- **Pakai WhatsApp Business.** Ada label, katalog, balasan cepat, dan pesan saat Anda tidak di tempat.
- **Beri label setiap prospek:** Baru, Sudah dikirim harga, Negosiasi, Jadi, Batal.
- **Buat balasan cepat** untuk daftar harga, alamat, dan cara bayar.
- **Sepuluh menit setiap hari:** buka label "Sudah dikirim harga" dan "Negosiasi", lalu hubungi semua yang sudah diam lebih dari dua hari.

Tahap ini mulai kewalahan saat yang membalas lebih dari satu atau dua orang. Label tidak mengingatkan siapa pun.

## Tahap 2: CRM sederhana

CRM adalah catatan bersama untuk setiap prospek: siapa, sampai tahap mana, apa langkah berikutnya, dan siapa yang mengerjakan.

- Pertanyaan dari formulir website **langsung tercatat.**
- Setiap prospek punya **langkah berikutnya dan penanggung jawab.**
- Seluruh tim melihat papan yang sama.
- Anda akhirnya punya angka: berapa yang masuk, berapa yang jadi, dan di mana mereka berhenti.

CRM tidak menggantikan WhatsApp. Obrolannya tetap di chat, statusnya di sistem.

## Tahap 3: saat CRM biasa tidak pas

CRM siap pakai dibuat untuk cara jualan yang umum. Kalau penawaran Anda butuh persetujuan, pesanan Anda berulang, atau ada tim lapangan, Anda bisa berakhir mengikuti maunya aplikasi. Di titik itu, [aplikasi yang dibuat sesuai alur Anda](/id/custom-business-tools) lebih masuk akal.

Kami sedang menyiapkan CRM sendiri, [Flowraze](/id/flowraze), untuk tim penjualan di Indonesia.

## Mulai dari tempat Anda sekarang

- Chat belum berlabel? **Tahap 1, hari ini, gratis.**
- Label sudah kewalahan dan tim bertambah? **Tahap 2, lalu sambungkan formulir website Anda.**
- Semakin banyak akal-akalan di CRM? **Saatnya melihat tahap 3.**

Belum yakin Anda di tahap mana? [Ceritakan cara jualan Anda](/id/contact). Kalau tahap yang gratis sudah cukup, kami akan bilang begitu.`
  }
};

export const hasIndonesianPost = (slug: string) => Object.hasOwn(postsId, slug);

/** The post in the visitor's language, or as it is when there is no translation. */
export function localizePost(post: BlogPost, locale: string): BlogPost {
  if (locale !== 'id' || !hasIndonesianPost(post.seo.slug)) return post;
  const { title, excerpt, content, metaTitle, metaDescription } = postsId[post.seo.slug];
  return { ...post, title, excerpt, content, seo: { ...post.seo, metaTitle, metaDescription } };
}

/** A post written only in Indonesian: its canonical address in the CMS is its own page under /id. */
export const isIndonesianPost = (post: BlogPost) => /(^|\/)id\/blog\//.test(post.seo.canonical);

export const readsInIndonesian = (post: BlogPost) => isIndonesianPost(post) || hasIndonesianPost(post.seo.slug);

/** English readers don't see posts that are only in Indonesian. Indonesian readers see what they can read first. */
export function localizePosts(posts: BlogPost[], locale: string): BlogPost[] {
  if (locale !== 'id') return posts.filter((post) => !isIndonesianPost(post));
  const readable = posts.filter(readsInIndonesian);
  return [...readable.map((post) => localizePost(post, locale)), ...posts.filter((post) => !readable.includes(post))];
}
