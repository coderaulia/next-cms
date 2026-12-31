import { CookieSettingsButton } from '@/components/CookieQuestion';
import { LegalRows } from '@/components/pages/LegalPageLayout';
import { Link } from '@/i18n/navigation';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

export const privacyCopy = defineCopy<LegalCopy>({
  en: {
    seo: { title: 'Privacy Policy | Vanaila', description: 'How Vanaila collects, uses, shares and protects your personal data, and the choices you have.' },
    title: 'Privacy Policy',
    subtitle: (companyName) => `How ${companyName} handles your personal data: why we need it, who helps us, how long we keep it, and what you can decide.`,
    sections: ({ companyName, email, address, google, meta }) => [
      {
        heading: 'Who we are',
        content: (
          <p>
            {companyName} (“Vanaila”, “we”) runs vanaila.com and decides how the personal data described here is used. You
            reach us at <a href={`mailto:${email}`}>{email}</a> or at {address}. This policy is about our website. When we
            build or run software for a client, the agreement with that client applies as well.
          </p>
        )
      },
      {
        heading: 'What we collect',
        content: (
          <>
            <ul>
              <li><strong>What you send us:</strong> name, email, company and message in the contact form, or what you write on WhatsApp or by email, with your number</li>
              <li><strong>Your account:</strong> name, email, WhatsApp number and password, if you make a wedding invitation</li>
              <li><strong>Your invitation:</strong> names, parents, photos, dates, places, texts, gift accounts and a song, if you upload one</li>
              <li><strong>Wedding guests:</strong> what the couple enters about them, their answers, and the photos they choose to send from the photobooth</li>
              <li><strong>Your visit:</strong> pages, clicks, device, language, country and where you came from. Only if you allow it</li>
              <li><strong>Security data:</strong> your IP address, for a short time</li>
            </ul>
            <p>Every item, with how long we keep it, is on the <Link href="/data-collection">Data Collection</Link> page.</p>
          </>
        )
      },
      {
        heading: 'Why we use it, and on what ground',
        content: (
          <LegalRows
            label="Purposes and legal grounds"
            wide
            rows={[
              ['Purpose', 'Legal ground'],
              ['Answer your message and prepare a project', 'Your request, before a contract'],
              ['Run your account, invitation and guest list', 'Our agreement with you'],
              ['Keep the photos guests send for the couple', 'The guest’s choice to send them'],
              ['Statistics about visits', 'Your permission'],
              ['Learn which ads and links bring customers, and advertise', 'Your permission'],
              ['Send you news and offers', 'Your permission, by a box you tick yourself'],
              ['Protect the website, and choose the first language', 'Our legitimate interest in a safe and readable website'],
              ['Keep payment records', 'A legal obligation']
            ]}
          />
        )
      },
      {
        heading: 'Your permission',
        content: (
          <>
            <p>
              We ask before statistics or marketing begin, separately for each. Saying no costs you nothing, and the website
              keeps working. We keep a record of what you chose and when. You can withdraw a permission as easily as you gave
              it. What happened before that stays lawful, but we delete the visits we recorded for you.
            </p>
            <CookieSettingsButton />
            <p>To stop news and offers, answer “stop” to any of them or use <Link href="/data-requests">Your Data</Link>.</p>
          </>
        )
      },
      {
        heading: 'Who receives data',
        content: (
          <>
            <p>We do not sell personal data. These companies handle some of it for us, only to provide their service:</p>
            <ul>
              <li><strong>Supabase:</strong> our database and the storage of pictures and songs</li>
              <li><strong>Cloudflare:</strong> the storage of photos and songs in wedding invitations, including the photos guests send</li>
              <li><strong>Hostinger:</strong> the server the website runs on, and our email: messages you send us and emails from us to you</li>
              {google ? <li><strong>Google:</strong> Analytics and Ads, only if you allow them, under <a href="https://policies.google.com/technologies/partner-sites">Google&apos;s own terms</a></li> : null}
              {meta ? <li><strong>Meta:</strong> the Meta Pixel, only if you allow marketing. It measures our ads on Facebook and Instagram, and Meta also uses this data itself, under <a href="https://www.facebook.com/privacy/policy">its own privacy policy</a></li> : null}
              <li><strong>Services that alert our team</strong> to a new message or order. Alerts on our own devices pass through Google, Apple, Mozilla or Microsoft, encrypted so that they cannot read them</li>
            </ul>
            <p>
              WhatsApp and Instagram belong to Meta and follow their own rules when you contact us there. We give data to an
              authority only when the law requires it.
            </p>
          </>
        )
      },
      {
        heading: 'Data outside Indonesia',
        content: (
          <>
            <p>
              Some of these companies have servers outside Indonesia, so your data may be stored or read there. We use them
              because they run the database, storage and server this website needs.
            </p>
            <ul>
              <li><strong>Protection:</strong> the terms of these providers commit them to protect the data and to use it only for their service to us</li>
              <li><strong>Risk:</strong> the rules in another country can differ from those in Indonesia, and an authority there may ask for data</li>
              <li><strong>What we do about it:</strong> data travels encrypted, we send only what the service needs, and few people can open it</li>
              <li><strong>Your rights stay the same:</strong> send your request to us, and we have it carried out there too</li>
            </ul>
            <p>Ask us if you want to know in which country your data is.</p>
          </>
        )
      },
      {
        heading: 'How long we keep it',
        content: (
          <LegalRows
            label="How long we keep data"
            wide
            rows={[
              ['Data', 'Kept for'],
              ['Contact messages', 'Up to 3 years after our last contact'],
              ['Proposals we write for you', 'As long as your message, and deleted together with it'],
              ['Accounts, invitations and guest lists', 'Until you delete them'],
              ['Songs and guests’ photos', 'Until they are deleted, at the latest with the invitation'],
              ['Drafts that are never paid for', '12 months after the last change'],
              ['Statistics', '12 months, or until you withdraw your permission'],
              ['Proof of your cookie choice', '24 months'],
              ['Payment records', 'As long as tax law requires']
            ]}
          />
        )
      },
      {
        heading: 'How we protect it',
        content: (
          <p>
            Traffic to the website is encrypted. Passwords are stored in a form nobody can read, guest links are long random
            codes, logins are limited, and only team members who need it can open the data. No system is perfectly safe. If a
            leak affects your data, we tell you and the authority within 3 × 24 hours: what happened, which data, and what we
            are doing about it.
          </p>
        )
      },
      {
        heading: 'Your rights',
        content: (
          <>
            <p>
              You can ask to see, correct, complete, delete or receive your data, to stop or restrict its use, to object, and
              to withdraw a permission. We take no decisions about you by computer alone.
            </p>
            <p>
              <Link href="/data-requests">Your Data</Link> shows how to do it and how fast we act. These rights come from
              Indonesia&apos;s Personal Data Protection Law (Law No. 27 of 2022). For visitors from the European Union we also
              follow the GDPR.
            </p>
          </>
        )
      },
      {
        heading: 'Children',
        content: (
          <p>
            Our services are for adults, and you must be 18 to create an account. Children may appear on a guest list or in
            photos that a couple adds, and the couple needs the parents&apos; permission for that. Guests who
            send a photo from the photobooth should only send pictures of people who agree, and parents decide for their
            children. If you think we have data of
            a child that should not be here, tell us and we remove it.
          </p>
        )
      },
      {
        heading: 'Changes',
        content: (
          <p>
            When this policy changes, we announce it here before it starts, and customers with an account also get a message.
            The date at the top changes too. If we want to use data for something new, we ask for
            your permission again first.
          </p>
        )
      },
      {
        heading: 'Contact and complaints',
        content: (
          <p>
            <strong>{companyName}</strong>
            <br />
            {address}
            <br />
            <a href={`mailto:${email}`}>{email}</a>
            <br />
            You may also complain to the data protection authority in your country.
          </p>
        )
      }
    ]
  },
  id: {
    seo: { title: 'Kebijakan Privasi | Vanaila', description: 'Cara Vanaila mengumpulkan, memakai, membagikan, dan melindungi data pribadi Anda, serta pilihan yang Anda miliki.' },
    title: 'Kebijakan Privasi',
    subtitle: (companyName) => `Cara ${companyName} menangani data pribadi Anda: mengapa diperlukan, siapa yang membantu kami, berapa lama disimpan, dan apa yang bisa Anda tentukan.`,
    sections: ({ companyName, email, address, google, meta }) => [
      {
        heading: 'Siapa kami',
        content: (
          <p>
            {companyName} (“Vanaila”, “kami”) mengelola vanaila.com dan menentukan bagaimana data pribadi di halaman ini
            dipakai. Anda bisa menghubungi kami di <a href={`mailto:${email}`}>{email}</a> atau di {address}. Kebijakan ini
            tentang website kami. Jika kami membuat atau menjalankan software untuk klien, perjanjian dengan klien itu juga
            berlaku.
          </p>
        )
      },
      {
        heading: 'Yang kami kumpulkan',
        content: (
          <>
            <ul>
              <li><strong>Yang Anda kirim:</strong> nama, email, perusahaan, dan pesan di formulir kontak, atau yang Anda tulis lewat WhatsApp atau email, beserta nomor Anda</li>
              <li><strong>Akun Anda:</strong> nama, email, nomor WhatsApp, dan kata sandi, jika Anda membuat undangan pernikahan</li>
              <li><strong>Undangan Anda:</strong> nama, orang tua, foto, tanggal, tempat, teks, rekening hadiah, dan lagu jika Anda mengunggahnya</li>
              <li><strong>Tamu undangan:</strong> yang diisi mempelai tentang mereka, jawaban mereka, dan foto yang mereka pilih untuk dikirim dari photobooth</li>
              <li><strong>Kunjungan Anda:</strong> halaman, klik, perangkat, bahasa, negara, dan asal kunjungan. Hanya jika Anda mengizinkan</li>
              <li><strong>Data keamanan:</strong> alamat IP Anda, untuk waktu singkat</li>
            </ul>
            <p>Setiap data dan lama penyimpanannya ada di halaman <Link href="/data-collection">Pengumpulan Data</Link>.</p>
          </>
        )
      },
      {
        heading: 'Tujuan dan dasar hukumnya',
        content: (
          <LegalRows
            label="Tujuan dan dasar hukum"
            wide
            rows={[
              ['Tujuan', 'Dasar hukum'],
              ['Membalas pesan Anda dan menyiapkan proyek', 'Permintaan Anda, sebelum ada kontrak'],
              ['Menjalankan akun, undangan, dan daftar tamu', 'Perjanjian kami dengan Anda'],
              ['Menyimpan foto kiriman tamu untuk mempelai', 'Pilihan tamu untuk mengirimnya'],
              ['Statistik kunjungan', 'Izin Anda'],
              ['Mengetahui iklan dan tautan yang mendatangkan pelanggan, dan beriklan', 'Izin Anda'],
              ['Mengirim kabar dan penawaran', 'Izin Anda, lewat kotak yang Anda centang sendiri'],
              ['Melindungi website dan memilih bahasa pertama', 'Kepentingan kami yang sah atas website yang aman dan mudah dibaca'],
              ['Menyimpan catatan pembayaran', 'Kewajiban hukum']
            ]}
          />
        )
      },
      {
        heading: 'Izin Anda',
        content: (
          <>
            <p>
              Kami bertanya sebelum statistik atau pemasaran dimulai, terpisah untuk masing-masing. Menolak tidak merugikan
              Anda, dan website tetap berjalan. Kami mencatat pilihan Anda dan waktunya. Menarik izin semudah memberikannya.
              Yang terjadi sebelumnya tetap sah, tetapi catatan kunjungan Anda kami hapus.
            </p>
            <CookieSettingsButton />
            <p>Untuk berhenti menerima kabar dan penawaran, balas “stop” atau pakai halaman <Link href="/data-requests">Data Anda</Link>.</p>
          </>
        )
      },
      {
        heading: 'Siapa yang menerima data',
        content: (
          <>
            <p>Kami tidak menjual data pribadi. Perusahaan berikut menangani sebagian data untuk kami, hanya untuk menyediakan layanannya:</p>
            <ul>
              <li><strong>Supabase:</strong> database kami dan penyimpanan gambar serta lagu</li>
              <li><strong>Cloudflare:</strong> penyimpanan foto dan lagu undangan pernikahan, termasuk foto kiriman tamu</li>
              <li><strong>Hostinger:</strong> server tempat website berjalan, dan email kami: pesan yang Anda kirim dan email dari kami kepada Anda</li>
              {google ? <li><strong>Google:</strong> Analytics dan Ads, hanya jika Anda mengizinkan, menurut <a href="https://policies.google.com/technologies/partner-sites?hl=id">ketentuan Google sendiri</a></li> : null}
              {meta ? <li><strong>Meta:</strong> Meta Pixel, hanya jika Anda mengizinkan pemasaran. Gunanya mengukur iklan kami di Facebook dan Instagram, dan Meta juga memakai data ini sendiri menurut <a href="https://www.facebook.com/privacy/policy">kebijakan privasinya</a></li> : null}
              <li><strong>Layanan pemberi tahu tim kami</strong> saat ada pesan atau pesanan baru. Pemberitahuan di perangkat kami lewat Google, Apple, Mozilla, atau Microsoft, terenkripsi sehingga mereka tidak bisa membacanya</li>
            </ul>
            <p>
              WhatsApp dan Instagram milik Meta dan punya aturannya sendiri saat Anda menghubungi kami di sana. Kami
              memberikan data kepada lembaga negara hanya jika diwajibkan hukum.
            </p>
          </>
        )
      },
      {
        heading: 'Data di luar Indonesia',
        content: (
          <>
            <p>
              Sebagian perusahaan ini punya server di luar Indonesia, sehingga data Anda dapat disimpan atau dibaca di sana. Kami
              memakainya karena mereka menjalankan database, penyimpanan, dan server yang diperlukan website ini.
            </p>
            <ul>
              <li><strong>Pelindungan:</strong> ketentuan penyedia ini mewajibkan mereka melindungi data dan memakainya hanya untuk layanan mereka kepada kami</li>
              <li><strong>Risiko:</strong> aturan di negara lain bisa berbeda dari aturan di Indonesia, dan lembaga di sana dapat meminta data</li>
              <li><strong>Yang kami lakukan:</strong> data dikirim terenkripsi, kami hanya mengirim yang diperlukan layanan itu, dan hanya sedikit orang yang bisa membukanya</li>
              <li><strong>Hak Anda tetap sama:</strong> kirim permintaan Anda kepada kami, dan kami menjalankannya di sana juga</li>
            </ul>
            <p>Tanyakan kepada kami jika Anda ingin tahu di negara mana data Anda berada.</p>
          </>
        )
      },
      {
        heading: 'Berapa lama disimpan',
        content: (
          <LegalRows
            label="Lama penyimpanan data"
            wide
            rows={[
              ['Data', 'Disimpan selama'],
              ['Pesan kontak', 'Paling lama 3 tahun setelah kontak terakhir'],
              ['Proposal yang kami tulis untuk Anda', 'Selama pesan Anda disimpan, dan dihapus bersamanya'],
              ['Akun, undangan, dan daftar tamu', 'Sampai Anda menghapusnya'],
              ['Lagu dan foto kiriman tamu', 'Sampai dihapus, paling lambat bersama undangannya'],
              ['Draf yang tidak pernah dibayar', '12 bulan setelah perubahan terakhir'],
              ['Statistik', '12 bulan, atau sampai Anda menarik izin'],
              ['Bukti pilihan cookie Anda', '24 bulan'],
              ['Catatan pembayaran', 'Selama diwajibkan aturan pajak']
            ]}
          />
        )
      },
      {
        heading: 'Cara kami melindunginya',
        content: (
          <p>
            Lalu lintas ke website dienkripsi. Kata sandi disimpan dalam bentuk yang tidak bisa dibaca siapa pun, tautan tamu
            berupa kode acak yang panjang, percobaan login dibatasi, dan hanya anggota tim yang memerlukannya bisa membuka
            data. Tidak ada sistem yang sepenuhnya aman. Jika kebocoran menyangkut data Anda, kami memberi tahu Anda dan
            lembaga berwenang dalam 3 × 24 jam: apa yang terjadi, data apa, dan apa yang kami lakukan.
          </p>
        )
      },
      {
        heading: 'Hak Anda',
        content: (
          <>
            <p>
              Anda bisa meminta untuk melihat, memperbaiki, melengkapi, menghapus, atau menerima data Anda, menghentikan atau
              membatasi pemakaiannya, mengajukan keberatan, dan menarik izin. Kami tidak mengambil keputusan tentang Anda
              hanya dengan komputer.
            </p>
            <p>
              Halaman <Link href="/data-requests">Data Anda</Link> menjelaskan caranya dan seberapa cepat kami bertindak. Hak ini
              berasal dari Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Untuk pengunjung dari Uni Eropa,
              kami juga mengikuti GDPR.
            </p>
          </>
        )
      },
      {
        heading: 'Anak-anak',
        content: (
          <p>
            Layanan kami untuk orang dewasa, dan Anda harus berusia 18 tahun untuk membuat akun. Anak bisa saja ada di daftar
            tamu atau foto yang ditambahkan mempelai, dan untuk itu mempelai memerlukan izin orang tuanya. Tamu yang mengirim
            foto dari photobooth hendaknya hanya mengirim foto orang yang setuju, dan untuk anak orang tuanya yang memutuskan.
            Jika menurut Anda
            ada data anak yang tidak seharusnya di sini, beri tahu kami dan kami menghapusnya.
          </p>
        )
      },
      {
        heading: 'Perubahan',
        content: (
          <p>
            Jika kebijakan ini berubah, kami mengumumkannya di sini sebelum berlaku, dan pelanggan yang punya akun juga menerima
            pesan. Tanggal di bagian atas ikut berubah. Jika kami ingin memakai data untuk hal baru, kami
            meminta izin Anda lagi lebih dulu.
          </p>
        )
      },
      {
        heading: 'Kontak dan pengaduan',
        content: (
          <p>
            <strong>{companyName}</strong>
            <br />
            {address}
            <br />
            <a href={`mailto:${email}`}>{email}</a>
            <br />
            Anda juga boleh mengadu ke lembaga pelindungan data di negara Anda.
          </p>
        )
      }
    ]
  }
});
