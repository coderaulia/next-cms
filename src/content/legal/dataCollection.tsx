import { LegalRows } from '@/components/pages/LegalPageLayout';
import { albumPhotoMb, albumPhotosPerGuest } from '@/config/invitation-options';
import { Link } from '@/i18n/navigation';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

/** What the site really stores. Keep it in line with src/db/schema.ts and the periods in src/features/privacy/store.ts. */
export const dataCollectionCopy = defineCopy<LegalCopy>({
  en: {
    seo: { title: 'Data Collection | Vanaila', description: 'Exactly which data vanaila.com collects, when, why, who can see it, and how long it is kept.' },
    title: 'Data Collection',
    subtitle: () => 'Exactly what we collect, when, why, and how long we keep it. Nothing here is sold.',
    sections: ({ google, meta }) => [
      {
        heading: 'At a glance',
        content: (
          <LegalRows
            label="Data at a glance"
            wide
            rows={[
              ['When', 'What', 'Your permission'],
              ['You only look around', 'Nothing in our statistics', 'Asked first'],
              ['You allow statistics', 'Pages, clicks, device, language, country', 'Yes, and you can withdraw it'],
              ['You allow marketing', 'Which ad or link brought you here', 'Yes, and you can withdraw it'],
              ['You send a form', 'What you fill in', 'You send it yourself'],
              ['You make an invitation', 'Your account, the invitation and the guest list', 'You accept the terms and this policy'],
              ['You send a photo from an invitation', 'The photo and your name', 'You send it yourself'],
              ['Always', 'Your IP address, briefly, for security and to pick a language', 'Needed to run a safe website']
            ]}
          />
        )
      },
      {
        heading: 'Contact form',
        content: (
          <>
            <LegalRows
              label="Contact form"
              rows={[
                ['Field', 'Required'],
                ['Name', 'Yes'],
                ['Email address', 'Yes'],
                ['Company', 'No'],
                ['Service you are interested in', 'Yes'],
                ['Your message', 'Yes'],
                ['Whether you want news and offers', 'No, and off unless you tick it']
              ]}
            />
            <p>We use it to answer you and prepare your project. We keep it for up to 3 years after our last contact.</p>
          </>
        )
      },
      {
        heading: 'Invitation accounts',
        content: (
          <>
            <LegalRows
              label="Invitation accounts"
              wide
              rows={[
                ['Data', 'Why', 'Kept for'],
                ['Name, email, WhatsApp number', 'Your account, your order and help with it', 'Until you delete your account'],
                ['Password', 'Logging in. We store only a scrambled form that we cannot read', 'Until you delete your account'],
                ['Names, parents, photos, dates, places and texts', 'To make and show the invitation', 'Until you delete the invitation or account'],
                ['Your own song (MP3), and your confirmation that you may use it', 'Played in your invitation', 'Until you replace it or delete the invitation or account'],
                ['Bank or e-wallet numbers you add for gifts', 'Shown to your guests in the invitation', 'Until you remove them'],
                ['Package, order and publishing dates', 'Your order, and our records', 'Until you delete your account. Payment records as long as tax law requires'],
                ['Drafts that are never paid for', 'So you can continue later', '12 months after the last change']
              ]}
            />
            <p>Photos and songs have a long random address, but anyone who has that address can open the file.</p>
          </>
        )
      },
      {
        heading: 'Wedding guests',
        content: (
          <>
            <p>
              The couple enters the guest list. We handle it for them, only to run the invitation, and never use it for our
              own marketing.
            </p>
            <LegalRows
              label="Wedding guests"
              wide
              rows={[
                ['Data', 'Who sees it'],
                ['Name, group and number of seats', 'The couple, the people at the door and the guest'],
                ['Phone number, if the couple adds it', 'The couple'],
                ['When the link was sent and first opened', 'The couple'],
                ['Attendance and number of people', 'The couple and the people at the door'],
                ['Good wishes, with your name', 'Everyone who opens that invitation, unless the couple hides it'],
                ['Time of arrival', 'The couple and the people at the door'],
                ['Photos you send from the photobooth, with your name', 'The couple, and our team for support. All invited guests if the couple allows it']
              ]}
            />
            <p>All of this is deleted with the invitation. Our own team can see it when needed to help the couple.</p>
          </>
        )
      },
      {
        heading: 'Photobooth',
        content: (
          <ul>
            <li>Guests can take photos with their camera or choose them from their phone. The camera is only used while the photobooth is open</li>
            <li>The picture is put together on your own phone. Nothing is sent until you press send</li>
            <li>A sent photo (up to {albumPhotoMb} MB, up to {albumPhotosPerGuest} per guest) goes to the couple’s album with your name. Location data is removed</li>
            <li>You can delete your photo on your own invitation page. The couple can hide or delete it too</li>
            <li>It is stored with the same provider as the invitation photos and deleted with the invitation at the latest</li>
            <li>Only send photos of people who agree. Parents decide for their children</li>
          </ul>
        )
      },
      {
        heading: 'Statistics, with your permission',
        content: (
          <>
            <LegalRows
              label="Statistics"
              wide
              rows={[
                ['Data', 'Example'],
                ['Page, date and time', '/website-development'],
                ['Where you came from, and campaign labels in the link', 'instagram.com, utm_campaign=launch'],
                ['Buttons you press', 'Home hero WhatsApp'],
                ['Time on the page and how far you scroll', '45 seconds, 80%'],
                ['Device, browser, system and screen size', 'Mobile, Chrome, Android, 390x844'],
                ['Language and time zone of your browser', 'id-ID, Asia/Jakarta'],
                ['Country: Indonesia or another country', 'Worked out from your IP address, which we then do not store'],
                ['A random visitor number', 'To see that several pages belong to one visitor']
              ]}
            />
            <p>
              We keep this for 12 months, or until you withdraw your permission. It stays in our own database
              {google ? ', and Google Analytics receives similar data' : ' and goes to no other analytics service'}.
            </p>
          </>
        )
      },
      {
        heading: 'Marketing, with your permission',
        content: (
          <>
            <p>
              If you allow both statistics and marketing, and then send us a form or create an account, we store with it: your first page
              and visit, the website, ad or campaign you came from, how many pages and visits there were, and your country. We
              keep the click number that an advertising platform adds to its links with your statistics.
            </p>
            <p>
              We only send you news and offers if you ticked the box for it. That is a separate choice from cookies.
              {google ? ' Google Ads receives the page you visit and whether you opened WhatsApp or sent a form, never what you wrote.' : ''}
              {meta ? ' Meta (Facebook and Instagram) receives the pages you visit, your IP address and browser, and whether you opened WhatsApp, sent a form or created an account, never what you wrote.' : ''}
            </p>
          </>
        )
      },
      {
        heading: 'Security and technical data',
        content: (
          <ul>
            <li><strong>IP address.</strong> We count how often a form or login is used from one address, to stop abuse. The counter expires within an hour and is then deleted, usually within a day</li>
            <li><strong>Language.</strong> We look at your IP address to show Indonesian first in Indonesia. We do not store it for this</li>
            <li><strong>Server logs.</strong> Our hosting provider keeps standard logs with IP address, browser, time and page, for security and repairs</li>
            <li><strong>Your cookie choice.</strong> We keep proof of what you chose and when, for 24 months, without your IP address</li>
            <li><strong>Domain check.</strong> The name you type is sent to the domain registries to see whether it is free. We do not store it</li>
          </ul>
        )
      },
      {
        heading: 'What we do not collect',
        content: (
          <ul>
            <li>Card numbers or bank logins: payment is arranged on WhatsApp, not on this website</li>
            <li>Health or biometric data</li>
            <li>Your exact location</li>
            <li>Data bought from others</li>
          </ul>
        )
      },
      {
        heading: 'More',
        content: (
          <p>
            Read the <Link href="/privacy-policy">Privacy Policy</Link> for our legal grounds and who helps us, the{' '}
            <Link href="/cookie-policy">Cookie Policy</Link> to change your choice, and <Link href="/data-requests">Your Data</Link>{' '}
            to see or delete what we have.
          </p>
        )
      }
    ]
  },
  id: {
    seo: { title: 'Pengumpulan Data | Vanaila', description: 'Data apa yang dikumpulkan vanaila.com, kapan, mengapa, siapa yang bisa melihatnya, dan berapa lama disimpan.' },
    title: 'Pengumpulan Data',
    subtitle: () => 'Apa saja yang kami kumpulkan, kapan, mengapa, dan berapa lama disimpan. Tidak ada yang dijual.',
    sections: ({ google, meta }) => [
      {
        heading: 'Ringkasan',
        content: (
          <LegalRows
            label="Ringkasan data"
            wide
            rows={[
              ['Kapan', 'Apa', 'Izin Anda'],
              ['Anda hanya melihat-lihat', 'Tidak ada di statistik kami', 'Ditanya dulu'],
              ['Anda mengizinkan statistik', 'Halaman, klik, perangkat, bahasa, negara', 'Ya, dan bisa ditarik'],
              ['Anda mengizinkan pemasaran', 'Iklan atau tautan yang membawa Anda ke sini', 'Ya, dan bisa ditarik'],
              ['Anda mengirim formulir', 'Yang Anda isi', 'Anda sendiri yang mengirim'],
              ['Anda membuat undangan', 'Akun, undangan, dan daftar tamu', 'Anda menyetujui ketentuan dan kebijakan ini'],
              ['Anda mengirim foto dari undangan', 'Foto dan nama Anda', 'Anda sendiri yang mengirim'],
              ['Selalu', 'Alamat IP Anda, sebentar, untuk keamanan dan memilih bahasa', 'Diperlukan agar website aman']
            ]}
          />
        )
      },
      {
        heading: 'Formulir kontak',
        content: (
          <>
            <LegalRows
              label="Formulir kontak"
              rows={[
                ['Kolom', 'Wajib'],
                ['Nama', 'Ya'],
                ['Alamat email', 'Ya'],
                ['Perusahaan', 'Tidak'],
                ['Layanan yang Anda minati', 'Ya'],
                ['Pesan Anda', 'Ya'],
                ['Apakah Anda ingin menerima kabar dan penawaran', 'Tidak, dan mati kecuali Anda mencentangnya']
              ]}
            />
            <p>Kami memakainya untuk membalas Anda dan menyiapkan proyek. Disimpan paling lama 3 tahun setelah kontak terakhir.</p>
          </>
        )
      },
      {
        heading: 'Akun undangan',
        content: (
          <>
            <LegalRows
              label="Akun undangan"
              wide
              rows={[
                ['Data', 'Alasan', 'Disimpan selama'],
                ['Nama, email, nomor WhatsApp', 'Akun, pesanan, dan bantuan untuk Anda', 'Sampai Anda menghapus akun'],
                ['Kata sandi', 'Untuk masuk. Kami hanya menyimpan bentuk teracak yang tidak bisa kami baca', 'Sampai Anda menghapus akun'],
                ['Nama, orang tua, foto, tanggal, tempat, dan teks', 'Untuk membuat dan menampilkan undangan', 'Sampai Anda menghapus undangan atau akun'],
                ['Lagu Anda (MP3), dan pernyataan bahwa Anda boleh memakainya', 'Diputar di undangan Anda', 'Sampai Anda menggantinya atau menghapus undangan atau akun'],
                ['Nomor rekening atau e-wallet untuk hadiah', 'Tampil kepada tamu di undangan', 'Sampai Anda menghapusnya'],
                ['Paket, tanggal pesan, dan tanggal terbit', 'Pesanan Anda dan catatan kami', 'Sampai Anda menghapus akun. Catatan pembayaran selama diwajibkan aturan pajak'],
                ['Draf yang tidak pernah dibayar', 'Supaya Anda bisa melanjutkannya', '12 bulan setelah perubahan terakhir']
              ]}
            />
            <p>Foto dan lagu punya alamat acak yang panjang, tetapi siapa pun yang memiliki alamat itu bisa membuka berkasnya.</p>
          </>
        )
      },
      {
        heading: 'Tamu undangan',
        content: (
          <>
            <p>
              Kedua mempelai mengisi daftar tamu. Kami menanganinya untuk mereka, hanya untuk menjalankan undangan, dan tidak
              pernah memakainya untuk pemasaran kami.
            </p>
            <LegalRows
              label="Tamu undangan"
              wide
              rows={[
                ['Data', 'Siapa yang melihat'],
                ['Nama, kelompok, dan jumlah kursi', 'Mempelai, penerima tamu, dan tamu itu sendiri'],
                ['Nomor telepon, jika diisi mempelai', 'Mempelai'],
                ['Kapan tautan dikirim dan pertama dibuka', 'Mempelai'],
                ['Kehadiran dan jumlah orang', 'Mempelai dan penerima tamu'],
                ['Ucapan, dengan nama Anda', 'Semua yang membuka undangan itu, kecuali disembunyikan mempelai'],
                ['Waktu datang', 'Mempelai dan penerima tamu'],
                ['Foto yang Anda kirim dari photobooth, dengan nama Anda', 'Mempelai, dan tim kami untuk bantuan. Semua tamu undangan jika mempelai mengizinkan']
              ]}
            />
            <p>Semua ini terhapus bersama undangannya. Tim kami bisa melihatnya jika perlu membantu mempelai.</p>
          </>
        )
      },
      {
        heading: 'Photobooth',
        content: (
          <ul>
            <li>Tamu bisa memotret dengan kamera atau memilih foto dari ponsel. Kamera hanya dipakai selama photobooth dibuka</li>
            <li>Hasil foto disusun di ponsel Anda sendiri. Tidak ada yang terkirim sebelum Anda menekan kirim</li>
            <li>Foto yang dikirim (maksimal {albumPhotoMb} MB, paling banyak {albumPhotosPerGuest} per tamu) masuk ke album mempelai dengan nama Anda. Data lokasinya dihapus</li>
            <li>Anda bisa menghapus foto Anda di halaman undangan Anda sendiri. Mempelai juga bisa menyembunyikan atau menghapusnya</li>
            <li>Disimpan di penyedia yang sama dengan foto undangan, dan terhapus paling lambat bersama undangannya</li>
            <li>Kirim hanya foto orang yang setuju. Untuk anak, orang tuanya yang memutuskan</li>
          </ul>
        )
      },
      {
        heading: 'Statistik, dengan izin Anda',
        content: (
          <>
            <LegalRows
              label="Statistik"
              wide
              rows={[
                ['Data', 'Contoh'],
                ['Halaman, tanggal, dan waktu', '/id/website-development'],
                ['Asal kunjungan dan penanda kampanye di tautan', 'instagram.com, utm_campaign=launch'],
                ['Tombol yang Anda tekan', 'Home hero WhatsApp'],
                ['Lama di halaman dan sejauh mana Anda menggulir', '45 detik, 80%'],
                ['Perangkat, browser, sistem, dan ukuran layar', 'Mobile, Chrome, Android, 390x844'],
                ['Bahasa dan zona waktu browser', 'id-ID, Asia/Jakarta'],
                ['Negara: Indonesia atau negara lain', 'Diketahui dari alamat IP, yang lalu tidak kami simpan'],
                ['Nomor pengunjung acak', 'Agar terlihat bahwa beberapa halaman dibuka satu pengunjung']
              ]}
            />
            <p>
              Disimpan 12 bulan, atau sampai Anda menarik izin. Data ini ada di database kami sendiri
              {google ? ', dan Google Analytics menerima data serupa' : ' dan tidak dikirim ke layanan analitik lain'}.
            </p>
          </>
        )
      },
      {
        heading: 'Pemasaran, dengan izin Anda',
        content: (
          <>
            <p>
              Jika Anda mengizinkan statistik dan pemasaran, lalu mengirim formulir atau membuat akun, kami menyimpan bersamanya: halaman
              dan kunjungan pertama Anda, website, iklan, atau kampanye asal Anda, jumlah halaman dan kunjungan, serta negara
              Anda. Nomor klik yang ditambahkan platform iklan pada tautannya kami simpan bersama statistik Anda.
            </p>
            <p>
              Kabar dan penawaran hanya kami kirim jika Anda mencentang kotaknya. Itu pilihan yang terpisah dari cookie.
              {google ? ' Google Ads menerima halaman yang Anda buka dan apakah Anda membuka WhatsApp atau mengirim formulir, bukan isi tulisan Anda.' : ''}
              {meta ? ' Meta (Facebook dan Instagram) menerima halaman yang Anda buka, alamat IP dan browser Anda, dan apakah Anda membuka WhatsApp, mengirim formulir, atau membuat akun, bukan isi tulisan Anda.' : ''}
            </p>
          </>
        )
      },
      {
        heading: 'Data keamanan dan teknis',
        content: (
          <ul>
            <li><strong>Alamat IP.</strong> Kami menghitung seberapa sering formulir atau login dipakai dari satu alamat, untuk mencegah penyalahgunaan. Hitungan ini berakhir dalam satu jam lalu dihapus, biasanya dalam sehari</li>
            <li><strong>Bahasa.</strong> Kami melihat alamat IP untuk menampilkan bahasa Indonesia lebih dulu di Indonesia. Untuk ini alamatnya tidak disimpan</li>
            <li><strong>Log server.</strong> Penyedia hosting kami menyimpan log standar berisi alamat IP, browser, waktu, dan halaman, untuk keamanan dan perbaikan</li>
            <li><strong>Pilihan cookie Anda.</strong> Kami menyimpan bukti pilihan Anda dan waktunya selama 24 bulan, tanpa alamat IP</li>
            <li><strong>Cek domain.</strong> Nama yang Anda ketik dikirim ke pengelola domain untuk melihat apakah masih tersedia. Kami tidak menyimpannya</li>
          </ul>
        )
      },
      {
        heading: 'Yang tidak kami kumpulkan',
        content: (
          <ul>
            <li>Nomor kartu atau login bank: pembayaran diatur lewat WhatsApp, bukan di website ini</li>
            <li>Data kesehatan atau biometrik</li>
            <li>Lokasi persis Anda</li>
            <li>Data yang dibeli dari pihak lain</li>
          </ul>
        )
      },
      {
        heading: 'Selengkapnya',
        content: (
          <p>
            Baca <Link href="/privacy-policy">Kebijakan Privasi</Link> untuk dasar hukum dan pihak yang membantu kami,{' '}
            <Link href="/cookie-policy">Kebijakan Cookie</Link> untuk mengubah pilihan, dan{' '}
            <Link href="/data-requests">Data Anda</Link> untuk melihat atau menghapus data yang ada pada kami.
          </p>
        )
      }
    ]
  }
});
