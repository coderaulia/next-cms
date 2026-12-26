import type { PortfolioProject } from '@/features/cms/types';

type ProjectWords = {
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  serviceType: string;
  industry: string;
  metaTitle: string;
  metaDescription: string;
};

/**
 * Indonesian versions of the portfolio projects, by address. The project itself (title, pictures, topics, links) stays in
 * the CMS; a project that is not in this list stays English under /id. The sites under /w are work we created: never
 * write about a client there.
 */
const projectsId: Record<string, ProjectWords> = {
  'hr-performance': {
    summary: 'Aplikasi kinerja HR untuk mengelola KPI, melihat dasbor analitik, memantau kinerja karyawan, dan menganalisis kebutuhan pelatihan.',
    challenge: 'Perusahaan ini memerlukan satu sistem internal untuk mengukur KPI, melihat laporan, dan memantau kompetensi di semua tim.',
    solution: 'Kami membuat aplikasi web khusus dengan dasbor kinerja, modul KPI, catatan karyawan, dan tampilan yang berbeda untuk setiap peran di alur kerja HR.',
    outcome: 'Tim HR punya aplikasi internal sendiri untuk memantau kinerja dan prioritas pelatihan, dengan laporan yang lebih jelas dan cara kerja yang seragam.',
    serviceType: 'Aplikasi Web Khusus',
    industry: 'Sumber Daya Manusia',
    metaTitle: 'Studi Kasus HR Performance | Sistem KPI dan Analitik HR',
    metaDescription: 'Studi kasus sistem HR khusus: pengelolaan KPI, dasbor analitik, pemantauan kinerja karyawan, dan analisis kebutuhan pelatihan.'
  },
  flowraze: {
    summary: 'Flowraze adalah CRM dan analitik operasional untuk tim penjualan yang sedang tumbuh. Setiap perusahaan punya ruang kerja sendiri untuk mengelola prospek, deal, kampanye, target, tagihan, dan kinerja tim.',
    challenge: 'Salah satu klien kami, sebuah perusahaan MCN, memerlukan aplikasi khusus untuk mengelola proses penjualan, menganalisis datanya, dan melihat kinerja tim sales.',
    solution: 'Kami membuat aplikasi khusus yang juga bisa dipakai perusahaan lain.',
    outcome: `CRM lengkap untuk memantau penjualan, analitik, dan KPI. Saat ini masih versi beta dengan fitur berikut:

Prospek: ikuti setiap prospek dari awal sampai selesai, lengkap dengan status, sumber, dan penanggung jawabnya.
Pipeline: papan Kanban untuk memindahkan deal dari prospek sampai closing.
Kampanye: pantau kampanye pemasaran dan prospek yang dihasilkannya.
Aktivitas: catat telepon, catatan, dan tindak lanjut untuk setiap prospek, dengan riwayat lengkap.
Dasbor dan analitik: pendapatan, tingkat konversi, dan kondisi pipeline secara langsung.
Kinerja tim: laporan per orang untuk prospek yang ditangani, deal yang menang, dan pendapatannya.
Target penjualan: target perusahaan, tim, dan perorangan, beserta pencapaiannya.
Admin platform: kelola perusahaan, pengguna, tagihan, invoice, dan pengecekan pembayaran manual.
Pencarian: cari prospek, deal, kampanye, dan aktivitas dari mana saja.
Ekspor data: unduh data yang sudah disaring sebagai CSV atau laporan PDF.
API dan webhook: hubungkan dengan aplikasi lain lewat kunci API dan webhook.
Pengaturan dan keamanan: verifikasi email, reset kata sandi, undangan, tagihan, dan hak akses menurut peran.`,
    serviceType: 'Pembuatan Website',
    industry: '',
    metaTitle: 'Flowraze: CRM untuk Tim Penjualan | Vanaila',
    metaDescription: 'CRM dan analitik operasional untuk tim penjualan: prospek, deal, kampanye, target, tagihan, dan kinerja tim dalam satu ruang kerja.'
  },
  greenretech: {
    summary: 'Website WooCommerce untuk menjual pelet kayu ke pembeli internasional, dengan tampilan produk yang lebih rapi dan pesan yang diarahkan ke pasar ekspor.',
    challenge: 'Bisnis ini memerlukan toko online profesional yang menunjukkan mutu produknya, menampilkan katalog, dan memudahkan pembeli dari luar negeri.',
    solution: 'Kami membuat toko berbasis WooCommerce dengan bagian produk, informasi yang membangun kepercayaan, dan tampilan yang cocok untuk pembeli industri di luar negeri.',
    outcome: 'Greenretech punya kanal penjualan online yang lebih meyakinkan untuk pelet kayu premium, dan tampil lebih kuat di depan calon pembeli internasional.',
    serviceType: 'Toko Online',
    industry: 'Ekspor Energi',
    metaTitle: 'Studi Kasus Greenretech | Website Ekspor WooCommerce',
    metaDescription: 'Studi kasus WooCommerce untuk Greenretech: toko online profesional untuk menjual pelet kayu ke pembeli internasional.'
  },
  'maza-adventure': {
    summary: 'Website profil perusahaan untuk penyelenggara acara dan tur, dengan program outdoor, paket wisata, dan tampilan yang lebih bersemangat.',
    challenge: 'Maza Adventure memerlukan website modern yang bisa menunjukkan serunya kegiatan mereka, cepat membangun kepercayaan, dan membuat program utamanya mudah dipahami.',
    solution: 'Kami membuat website profil perusahaan bertema wisata, dengan cerita di bagian pembuka, sorotan program, dan jalur yang jelas bagi calon pelanggan untuk melihat kegiatannya.',
    outcome: 'Maza Adventure punya website promosi yang lebih kuat. Layanan acara dan turnya tampil lebih meyakinkan, dan calon pelanggan lebih mudah menghubungi mereka.',
    serviceType: 'Pembuatan Website',
    industry: 'Wisata & Acara',
    metaTitle: 'Studi Kasus Maza Adventure | Website Penyelenggara Tur',
    metaDescription: 'Studi kasus website Maza Adventure: menampilkan program acara dan tur dengan cerita yang lebih jelas dan susunan yang mengajak orang menghubungi.'
  },
  'ollama-custom-webui': {
    summary: 'Aplikasi modern di browser untuk memakai Ollama di komputer sendiri, dibuat dengan React 19, Hono, dan SQLite. Ada ruang kerja untuk banyak proyek, AI yang bisa menjalankan tugas, dan susunan kode yang modular.',
    challenge: 'Pelanggan memerlukan aplikasi web khusus agar bisa memakai AI di komputernya sendiri.',
    solution: 'Kami membuat aplikasi web yang cepat dan kaya fitur, dan terhubung langsung dengan Ollama di komputer yang sama.',
    outcome: 'Aplikasi web lokal untuk menjalankan Ollama, lengkap dengan pengelolaan proyek, riwayat, dan konteks percakapan.',
    serviceType: 'Aplikasi Web Khusus',
    industry: '',
    metaTitle: 'VanailaChat | Aplikasi Browser untuk Ollama',
    metaDescription: 'Aplikasi browser untuk memakai Ollama di komputer sendiri, dibuat dengan React 19, Hono, dan SQLite: banyak proyek dan AI yang menjalankan tugas.'
  },
  'assessment-app': {
    summary: 'Aplikasi web khusus untuk psikolog yang mengumpulkan data riset sosial budaya secara terstruktur. Aplikasi ini berhenti dipakai pada 2022, setelah masa risetnya selesai.',
    challenge: 'Tim riset memerlukan cara yang aman dan mudah untuk membagikan asesmen, mengumpulkan jawaban peserta, dan mengurangi pekerjaan manual di spreadsheet selama pengumpulan data.',
    solution: 'Kami merancang aplikasi web dengan alur yang memandu peserta, layar pengisian berbentuk formulir, dan halaman admin yang ringan, sehingga peneliti yang tidak teknis pun mudah mengumpulkan data di lapangan.',
    outcome: 'Pengumpulan data riset jadi lebih rapi. Aplikasinya sudah tidak aktif karena programnya selesai pada 2022, tetapi tetap jadi contoh yang baik dari aplikasi internal yang dibuat untuk satu tujuan.',
    serviceType: 'Aplikasi Web Khusus',
    industry: 'Riset Psikologi',
    metaTitle: 'Studi Kasus Assessment App | Aplikasi Pengumpulan Data Riset',
    metaDescription: 'Studi kasus aplikasi asesmen khusus yang membantu psikolog mengumpulkan data riset terstruktur dengan lebih efisien.'
  },
  'langgeng-sejahtera': {
    summary: 'Website profil perusahaan untuk produsen mebel, dirancang untuk menampilkan kegiatan, kemampuan, dan kredibilitas perusahaan.',
    challenge: 'Perusahaan ini memerlukan tampilan online yang lebih profesional untuk menjelaskan latar belakang produksinya dan membangun kepercayaan calon mitra bisnis.',
    solution: 'Kami membuat website profil perusahaan yang terstruktur, dengan susunan visual yang lebih kuat, cerita perusahaan, dan tempat yang jelas untuk menghubungi mereka.',
    outcome: 'Langgeng Sejahtera punya website profil yang lebih rapi, yang lebih jelas menunjukkan siapa mereka sebagai produsen dan posisi bisnisnya.',
    serviceType: 'Pembuatan Website',
    industry: 'Produsen Mebel',
    metaTitle: 'Studi Kasus Langgeng Sejahtera | Website Profil Perusahaan',
    metaDescription: 'Studi kasus website profil perusahaan Langgeng Sejahtera: kredibilitas, cerita bisnis, dan tampilan yang siap menerima calon mitra.'
  },
  'rumah-psikologi': {
    summary: 'Website profil untuk praktik psikologi, dirancang untuk menjelaskan layanan dan cara berkonsultasi dengan kesan yang tenang dan ramah.',
    challenge: 'Praktik ini memerlukan website yang lebih ramah dan tepercaya untuk mengenalkan layanannya dan membantu pengunjung memahami cara memulai konsultasi.',
    solution: 'Kami membuat tampilan yang lembut dan website profil yang terstruktur, dengan penekanan pada praktiknya, layanannya, dan langkah untuk berkonsultasi.',
    outcome: 'Rumah Psikologi punya pintu masuk online yang lebih jelas bagi calon klien, dan layanannya tampil lebih mudah didekati.',
    serviceType: 'Pembuatan Website',
    industry: 'Praktik Psikologi',
    metaTitle: 'Studi Kasus Rumah Psikologi | Website Praktik Psikologi',
    metaDescription: 'Studi kasus website praktik psikologi: layanan yang jelas, membangun kepercayaan, dan siap menerima konsultasi.'
  },
  'tilu-rupa': {
    summary: 'Website satu halaman untuk agensi kreatif di Bandung. Pengunjung bisa melihat karyanya, harganya, dan brief yang tinggal dilengkapi.',
    challenge: 'Agensi kecil sering menyimpan karyanya di Instagram. Orang yang suka tetap harus menanyakan dua hal yang sama lewat chat: mengerjakan apa saja, dan berapa biayanya?',
    solution: 'Kami menaruh jawabannya di satu halaman. Pengunjung menyaring karya menurut jenisnya, membaca harga setiap jasa, dan melengkapi satu kalimat yang menjadi brief mereka. Tiga bentuk di logonya berubah susunan menjadi cangkir, rumah, ikan, dan gunung, jadi halamannya menunjukkan keahlian agensi ini sebelum menjelaskannya.',
    outcome: 'Saring karya menurut jenisnya dan buka satu proyek. Lalu lengkapi briefnya dan lihat pesan yang akan diterima agensi.',
    serviceType: 'Pembuatan Website',
    industry: 'Agensi kreatif',
    metaTitle: 'Website Agensi Kreatif | Tilu Rupa',
    metaDescription: 'Website agensi kreatif di Bandung: karya yang bisa disaring, harga terbuka, dan brief yang tertulis sendiri. Dibuat oleh Vanaila. Buka dan coba.'
  },
  'sawindra-lestari': {
    summary: 'Website perusahaan dalam dua bahasa yang langsung mengantar pembeli, pencari kerja, dan warga sekitar ke hal yang mereka cari.',
    challenge: 'Pengunjung perusahaan sawit sangat beragam. Pembeli mencari spesifikasi, pelamar mencari lowongan, dan warga sekitar mencari tempat untuk mengadu. Profil perusahaan berbentuk PDF tidak cocok untuk semuanya.',
    solution: 'Halamannya dibuka dengan gambar seluruh perjalanan sawit, dari kebun sampai pelabuhan, dan siapa penanggung jawab setiap tahapnya. Di bawahnya, pengunjung memilih siapa mereka dan masuk ke bagiannya sendiri: produk dan penawaran, lowongan, atau formulir pengaduan yang menunjukkan cara pengaduan ditindaklanjuti. Semuanya tersedia dalam bahasa Indonesia dan Inggris.',
    outcome: 'Ikuti perjalanan buah dari kebun sampai pelabuhan, ganti ke bahasa Inggris, saring lowongannya, atau isi satu pengaduan.',
    serviceType: 'Pembuatan Website',
    industry: 'Kelapa sawit',
    metaTitle: 'Website Perusahaan Sawit | Sawindra Lestari',
    metaDescription: 'Website perusahaan sawit dalam bahasa Indonesia dan Inggris: produk, lowongan, laporan, dan kanal pengaduan. Dibuat oleh Vanaila. Buka dan coba.'
  },
  sandangkala: {
    summary: 'Toko pakaian yang disusun menurut waktu, dengan pencari ukuran dan stok untuk setiap ukuran.',
    challenge: 'Merek pakaian yang berjualan lewat chat seharian menjawab “ukuran M masih ada?”. Kalau pembeli menebak ukurannya, paketnya sering kembali.',
    solution: 'Tokonya bertanya jam berapa bajunya akan dipakai, dan warna halamannya mengikuti jam itu. Pencari ukuran mengubah tinggi dan berat badan menjadi ukuran, lalu menandainya di setiap produk. Ukuran yang habis tidak bisa dipilih, jadi tidak ada yang membayar barang yang sudah tidak ada.',
    outcome: 'Geser jamnya dari pagi ke malam, cari ukuran Anda, lalu masukkan sesuatu ke keranjang dan checkout. Tidak ada yang ditagih.',
    serviceType: 'Toko Online',
    industry: 'Pakaian',
    metaTitle: 'Toko Online Pakaian | Sandangkala',
    metaDescription: 'Toko online untuk merek pakaian: pencari ukuran, stok per ukuran, keranjang, dan checkout. Dibuat oleh Vanaila. Buka dan coba.'
  },
  embunara: {
    summary: 'Toko skincare yang mengajukan tiga pertanyaan, lalu menyarankan rutinitas dan menjelaskan setiap bahannya.',
    challenge: 'Orang yang baru mengenal satu merek skincare melihat delapan botol dan bingung harus mulai dari mana. Banyak yang bertanya lewat chat, atau membeli terlalu banyak lalu berhenti.',
    solution: 'Tiga pertanyaan ada di samping rak produknya. Saat Anda menjawab, botol yang Anda perlukan menyala dan yang lain memudar. Rutinitasnya dibagi pagi dan malam, dan setiap produk menjelaskan bahannya dengan kata sederhana beserta kadarnya. Halamannya juga menyebutkan kapan sebaiknya ke dokter.',
    outcome: 'Jawab ketiga pertanyaannya dan lihat raknya berubah. Baca isi salah satu serum, lalu masukkan seluruh rutinitasnya ke keranjang.',
    serviceType: 'Toko Online',
    industry: 'Skincare',
    metaTitle: 'Toko Online Skincare | Embunara',
    metaDescription: 'Toko online untuk merek skincare: kuis kulit, saran rutinitas, dan penjelasan bahan yang mudah dipahami. Dibuat oleh Vanaila. Buka dan coba.'
  },
  'dermaga-dingin': {
    summary: 'Aplikasi untuk gudang beku hasil laut: peta setiap rak, stok terlama keluar dulu, peringatan suhu, dan penagihan.',
    challenge: 'Kalau stok dicatat di kertas, ikan di bagian belakang gudang bisa menunggu berbulan-bulan sementara palet yang lebih baru keluar duluan. Pintu yang terbuka mungkin baru ketahuan besok paginya.',
    solution: 'Petanya menampilkan setiap rak, makin gelap kalau barangnya makin lama di sana. Satu pesanan berubah menjadi daftar pengambilan yang dimulai dari palet terlama dan menandainya di peta. Aplikasinya juga memantau suhu, memberi tahu orang yang tepat saat ruangan terlalu hangat, dan menghitung tagihan setiap pelanggan dari berat dan lama simpan.',
    outcome: 'Buat satu pesanan dan lihat rak mana yang diambil. Lalu buka pintu Ruang B dan lihat peringatannya muncul.',
    serviceType: 'Aplikasi Internal',
    industry: 'Gudang beku',
    metaTitle: 'Aplikasi Gudang Beku | Dermaga Dingin',
    metaDescription: 'Aplikasi untuk gudang beku hasil laut: peta rak, stok terlama keluar dulu, peringatan suhu, dan penagihan. Dibuat oleh Vanaila. Buka dan coba.'
  },
  'alat-tegap': {
    summary: 'Aplikasi untuk penyewaan alat berat: satu jadwal, pengingat servis, dan invoice dari jam kerja yang tercatat.',
    challenge: 'Dengan spreadsheet bersama, dua orang bisa menjanjikan ekskavator yang sama ke dua proyek. Servis bergantung pada jam kerja, padahal jamnya dicatat di tempat lain.',
    solution: 'Setiap unit punya satu baris di papan dua minggu. Aplikasinya menolak booking yang bertabrakan dan menyarankan unit serupa yang masih kosong. Operator mencatat jam kerja setiap hari, dan dari catatan itu muncul pengingat servis dan invoice, dengan jam minimum yang sudah dihitung.',
    outcome: 'Coba booking unit yang sudah terpakai dan baca saran aplikasinya. Lalu tambahkan jam kerja satu alat sampai waktunya servis.',
    serviceType: 'Aplikasi Internal',
    industry: 'Penyewaan alat berat',
    metaTitle: 'Aplikasi Penyewaan Alat Berat | Alat Tegap',
    metaDescription: 'Aplikasi penyewaan alat berat: papan booking, pengingat servis, dan invoice dari jam kerja yang tercatat. Dibuat oleh Vanaila. Buka dan coba.'
  },
  'vanaila-psikotest': {
    summary: 'Platform tes psikologi untuk rekrutmen dan penilaian talenta, dengan tes siap pakai seperti DISC, IQ, dan Big 5, skor otomatis, dan laporan untuk pengambil keputusan.',
    challenge: 'Perusahaan dan psikolog memerlukan cara untuk memberikan beberapa tes psikologi kepada banyak orang secara online, tanpa formulir kertas dan penilaian manual.',
    solution: 'Kami membuat platform yang memandu kandidat di setiap tes, menghentikan tes saat waktunya habis, menghitung skor secara otomatis, dan menampilkan hasilnya di dasbor.',
    outcome: 'Psikotest sekarang berjalan sebagai produk kami sendiri. Tim mengirim satu link tes ke kandidat dan membaca semua skornya di satu tempat.',
    serviceType: 'Aplikasi Web Khusus',
    industry: 'Tes Psikologi & HR',
    metaTitle: 'Studi Kasus Vanaila Psikotest | Platform Tes Psikologi',
    metaDescription: 'Studi kasus Vanaila Psikotest: platform tes psikologi dengan skor otomatis untuk rekrutmen dan riset.'
  },
  'bdo-clth': {
    summary: 'Toko online streetwear dengan huruf yang tegas, deretan produk yang digeser ke samping, keranjang interaktif, dan checkout sederhana, dirancang untuk rilisan fashion lokal.',
    challenge: 'Merek streetwear Bandung memerlukan toko online yang menunjukkan gayanya yang berani dan mudah dipakai di ponsel saat rilisan terbatas.',
    solution: 'Kami membuat toko dengan deretan produk yang digeser ke samping, desain kontras tinggi, tombol yang nyaman disentuh di ponsel, dan jalur singkat ke checkout.',
    outcome: 'Hasilnya toko online dengan gaya streetwear yang jelas dan mudah dijelajahi di ponsel.',
    serviceType: 'Pembuatan Toko Online',
    industry: 'Streetwear & Fashion',
    metaTitle: 'Studi Kasus BDO.CLTH | Pembuatan Toko Online',
    metaDescription: 'Studi kasus toko online streetwear BDO.CLTH: desain kontras tinggi, deretan produk yang digeser, dan checkout singkat untuk rilisan pakaian.'
  },
  vanailachat: {
    summary: 'Ruang kerja AI yang menjaga privasi dan aplikasi desktop Linux untuk developer: chat, riset, menulis kode, dan menjalankan asisten coding di komputer sendiri, dengan Ollama atau model cloud.',
    challenge: 'Developer dan organisasi yang peduli privasi makin memerlukan bantuan AI untuk menulis kode, tanpa membocorkan karya mereka, membayar biaya cloud bulanan yang terus naik, atau terkunci di satu platform tertutup.',
    solution: 'Kami membuat ruang kerja AI untuk desktop dan web dengan Tauri 2.0, Rust, dan React 19. Asisten coding Pi dan DeepSeek bisa ditukar, perubahan kode bisa ditinjau langsung, dan ingatannya tersimpan di SQLite di komputer sendiri. Aplikasinya terhubung ke Ollama, OpenRouter, 9Router, dan OpenAI, dan tersedia sebagai paket Linux (.deb, .rpm, .AppImage, AUR).',
    outcome: 'Aplikasi desktop dan web yang cepat dan 100% open source untuk komunitas developer Indonesia dan dunia, dengan perpindahan ruang kerja yang instan dan branch pengaman sekali klik.',
    serviceType: 'Aplikasi Desktop & AI',
    industry: 'Kecerdasan Buatan & Alat Developer',
    metaTitle: 'Studi Kasus VanailaChat | Ruang Kerja AI yang Menjaga Privasi',
    metaDescription: 'Studi kasus VanailaChat: ruang kerja AI di desktop dengan Rust, Tauri 2.0, dan React 19, model lokal Ollama, dan asisten coding yang bisa ditukar.'
  },
  briliamind: {
    summary: 'Website kursus online untuk menerbitkan kursus dari mentor, daftar kursus, dan landing page edukasi dengan tampilan yang bersih.',
    challenge: 'Briliamind memerlukan website terstruktur yang menampilkan kursus dengan jelas, mengajak orang mendaftar, dan membuat pilihan belajarnya mudah dijelajahi.',
    solution: 'Kami membuat website bergaya LMS dengan susunan yang rapi untuk kursus, mentor, dan manfaat belajar, dan tetap mudah dipahami pengunjung baru.',
    outcome: 'Briliamind punya etalase online yang lebih jelas untuk kursusnya, dan dasar yang lebih kuat untuk tumbuh lewat konten.',
    serviceType: 'Pembuatan Website',
    industry: 'Pendidikan',
    metaTitle: 'Studi Kasus Briliamind | Pembuatan Website LMS',
    metaDescription: 'Studi kasus website LMS untuk Briliamind: tampilan kursus, susunan konten edukasi, dan mendatangkan calon peserta.'
  }
};

/** Topic names in Indonesian, by the English topic in lower case with hyphens. Other topics stay as they are. */
const topicsId: Record<string, string> = {
  agency: 'Agensi',
  agriculture: 'Pertanian',
  'ai-workstation': 'Ruang kerja AI',
  analytics: 'Analitik',
  assessment: 'Asesmen',
  beauty: 'Kecantikan',
  'company-profile': 'Profil perusahaan',
  'custom-app': 'Aplikasi khusus',
  'desktop-app': 'Aplikasi desktop',
  ecommerce: 'E-commerce',
  education: 'Pendidikan',
  events: 'Acara',
  export: 'Ekspor',
  'hr-system': 'Sistem HR',
  'local-ai': 'AI lokal',
  manufacturing: 'Manufaktur',
  'online-shop': 'Toko online',
  psychology: 'Psikologi',
  research: 'Riset',
  scheduling: 'Penjadwalan',
  tourism: 'Wisata',
  warehouse: 'Gudang'
};

export const projectTopic = (tag: string, locale: string) =>
  (locale === 'id' && topicsId[tag.trim().toLowerCase().replace(/\s+/g, '-')]) || tag;

export const hasIndonesianProject = (slug: string) => Object.hasOwn(projectsId, slug);

/** The project in the visitor's language, or as it is when there is no translation. */
export function localizeProject(project: PortfolioProject, locale: string): PortfolioProject {
  if (locale !== 'id' || !hasIndonesianProject(project.seo.slug)) return project;
  const { metaTitle, metaDescription, ...words } = projectsId[project.seo.slug];
  // What an editor leaves out in English stays out in Indonesian too.
  const shown = Object.fromEntries(
    Object.entries(words).filter(([field]) => project[field as keyof typeof words]?.trim())
  );
  return { ...project, ...shown, seo: { ...project.seo, metaTitle, metaDescription } };
}
