import { CookieChoiceButton } from '@/components/GoogleTag';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

export const privacyCopy = defineCopy<LegalCopy>({
  en: {
    seo: {
      title: 'Privacy Policy | Vanaila',
      description:
        'Learn how Vanaila Digital collects, uses, and protects your personal information when you use our website and services.'
    },
    title: 'Privacy Policy',
    subtitle: (companyName) =>
      `${companyName} respects your privacy and is committed to protecting your personal data. This policy explains what we collect, why we collect it, and your rights.`,
    sections: ({ companyName, email, address, google }) => [
      {
        heading: 'Who We Are',
        content: (
          <p>
            {companyName} (&quot;Vanaila Digital&quot;, &quot;we&quot;, &quot;us&quot;, or
            &quot;our&quot;) operates the website at vanaila.com and related subdomains. We are
            registered in Indonesia and our primary office is located at {address}. For any
            privacy-related enquiries, contact us at{' '}
            <a href={`mailto:${email}`}>
              {email}
            </a>
            .
          </p>
        )
      },
      {
        heading: 'Information We Collect',
        content: (
          <>
            <p>
              We collect only the information necessary to provide our services and improve your
              experience. We do <strong>not</strong> sell your data to third parties.
            </p>
            <p>
              <strong>Information you provide directly</strong> — When you submit a contact or
              project brief form, we collect your name, business email address, company name (if
              provided), service category of interest, and a project overview description.
            </p>
            <p>
              <strong>Usage data we collect automatically</strong> — When you visit our website,
              our self-hosted analytics system records the page URL visited, the HTTP referrer
              (the page you came from), UTM campaign parameters (e.g., from email or ad links),
              and a randomly generated visitor identifier stored in your browser&apos;s local
              storage. Our own analytics system does not use cookies and sends nothing to others.
            </p>
            {google ? (
              <p>
                <strong>Google&apos;s tag</strong> — We also use Google&apos;s tag to see which ads
                and pages lead to a WhatsApp chat or a contact form. It sends Google the page you
                visit, technical data about your browser, and whether you opened WhatsApp or sent a
                form. It never sends what you typed. Google only stores cookies in your browser if
                you allow them.
              </p>
            ) : (
              <p>No data is sent to third-party analytics platforms such as Google Analytics.</p>
            )}
            <p>
              <strong>Technical data</strong> — Our web server receives standard HTTP request
              data including your IP address, browser type, operating system, and timestamp. This
              data is used only for security monitoring and to show Indonesian first to visitors
              from Indonesia. It is not linked to your identity.
            </p>
          </>
        )
      },
      {
        heading: 'How We Use Your Information',
        content: (
          <>
            <p>We use the information we collect for the following purposes:</p>
            <ul>
              <li>To respond to your project brief or enquiry and provide consultation services</li>
              <li>To understand which pages and content are most useful to our visitors</li>
              <li>To measure the effectiveness of marketing campaigns via UTM parameters</li>
              <li>To protect our website from unauthorised access and abuse</li>
              <li>To fulfil any legal obligations we may have under applicable law</li>
            </ul>
            <p>We do not use your data for automated decision-making or profiling.</p>
          </>
        )
      },
      {
        heading: 'Legal Basis for Processing (GDPR / UU PDP)',
        content: (
          <>
            <p>
              Depending on your location, different legal frameworks may apply. Our legal basis
              for processing personal data is:
            </p>
            <ul>
              <li>
                <strong>Contractual necessity</strong> — to respond to and fulfil your project
                enquiry
              </li>
              <li>
                <strong>Legitimate interests</strong> — to analyse website usage through
                self-hosted, cookieless analytics and to protect our systems
              </li>
              <li>
                <strong>Legal obligation</strong> — where applicable laws require us to retain
                certain records
              </li>
            </ul>
            <p>
              Where required, we will ask for your consent. You may withdraw consent at any time
              by contacting us.
            </p>
          </>
        )
      },
      {
        heading: 'Data Storage and Retention',
        content: (
          <>
            <p>
              Contact form submissions are stored in our secure database hosted on Supabase
              (PostgreSQL), which is operated on infrastructure within or proxied through the
              European Union and Southeast Asia regions. We retain contact submissions for up to
              3 years for business and tax record-keeping purposes, after which they are
              permanently deleted.
            </p>
            <p>
              Analytics records (visitor and session identifiers) are anonymised and retained for
              up to 12 months to allow us to identify usage trends over time.
            </p>
          </>
        )
      },
      {
        heading: 'Cookies and Local Storage',
        content: (
          <>
            <p>
              {google ? (
                <>
                  Google may set cookies for ad and visit measurement, but only after you allow
                  them. Until then, and if you say no, Google receives limited measurements without
                  cookies.
                </>
              ) : (
                <>
                  Our website does <strong>not</strong> use tracking cookies.
                </>
              )}{' '}
              We do use the
              browser&apos;s <code>localStorage</code> to store a randomly generated visitor
              identifier that helps us count unique visitors without identifying you personally.
              This identifier cannot be used to re-identify you.
            </p>
            {google ? <CookieChoiceButton /> : null}
            <p>
              We may set a session cookie for administrative users who log in to the admin panel.
              This cookie is strictly functional and is not used for tracking.
            </p>
            <p>
              Google Fonts are loaded through our own server (self-proxied) — your browser does
              not make requests directly to Google&apos;s servers.
            </p>
          </>
        )
      },
      {
        heading: 'Third-Party Services',
        content: (
          <>
            <p>
              We use a minimal set of third-party services. These may process data as part of
              providing their service:
            </p>
            <ul>
              <li>
                <strong>Supabase</strong> — database and media storage hosting. Your contact form
                data is stored here. Supabase is GDPR-compliant and data is processed under a
                Data Processing Agreement.
              </li>
              <li>
                <strong>Hostinger / web host</strong> — server infrastructure for running the
                website.
              </li>
              {google ? (
                <li>
                  <strong>Google Ads and Google Analytics</strong> — measuring our ads and visits.
                  Google handles this data under{' '}
                  <a href="https://policies.google.com/technologies/partner-sites">its own privacy terms</a>.
                </li>
              ) : null}
            </ul>
            <p>
              {google
                ? 'We do not use Facebook Pixel, Hotjar, or Intercom.'
                : 'We do not integrate Facebook Pixel, Google Analytics, Hotjar, Intercom, or any advertising network trackers.'}
            </p>
          </>
        )
      },
      {
        heading: 'Your Rights',
        content: (
          <>
            <p>
              Depending on your jurisdiction, you may have the following rights regarding your
              personal data:
            </p>
            <ul>
              <li>
                <strong>Right of access</strong> — request a copy of the personal data we hold
                about you
              </li>
              <li>
                <strong>Right to rectification</strong> — ask us to correct inaccurate data
              </li>
              <li>
                <strong>Right to erasure</strong> — request deletion of your personal data where
                there is no lawful reason to retain it
              </li>
              <li>
                <strong>Right to restrict processing</strong> — ask us to temporarily stop
                processing your data
              </li>
              <li>
                <strong>Right to data portability</strong> — receive your data in a
                machine-readable format
              </li>
              <li>
                <strong>Right to object</strong> — object to processing based on legitimate
                interests
              </li>
            </ul>
            <p>
              To exercise any of these rights, email{' '}
              <a href={`mailto:${email}`}>
                {email}
              </a>
              . We will respond within 30 days. For residents of Indonesia, these rights are
              recognised under UU PDP (Government Regulation on Personal Data Protection).
            </p>
          </>
        )
      },
      {
        heading: 'Children\'s Privacy',
        content: (
          <p>
            Our website and services are not directed at children under 16 years of age. We do
            not knowingly collect personal data from children. If you believe we have inadvertently
            collected such data, please contact us immediately.
          </p>
        )
      },
      {
        heading: 'Changes to This Policy',
        content: (
          <p>
            We may update this Privacy Policy from time to time. The effective date at the top of
            this page will be updated accordingly. We encourage you to review this page
            periodically. Continued use of our website after any update constitutes acceptance of
            the revised policy.
          </p>
        )
      },
      {
        heading: 'Contact and Complaints',
        content: (
          <>
            <p>
              For any privacy-related questions, data requests, or complaints, contact our data
              controller:
            </p>
            <p>
              <strong>{companyName}</strong>
              <br />
              {address}
              <br />
              Email:{' '}
              <a href={`mailto:${email}`}>
                {email}
              </a>
            </p>
            <p>
              If you are located in the European Union and are not satisfied with our response,
              you have the right to lodge a complaint with your local data protection authority.
            </p>
          </>
        )
      }
    ]
  },
  id: {
    seo: {
      title: 'Kebijakan Privasi | Vanaila',
      description:
        'Bagaimana Vanaila Digital mengumpulkan, memakai, dan melindungi data pribadi Anda saat Anda memakai website dan layanan kami.'
    },
    title: 'Kebijakan Privasi',
    subtitle: (companyName) =>
      `${companyName} menghormati privasi Anda dan berkomitmen melindungi data pribadi Anda. Kebijakan ini menjelaskan apa yang kami kumpulkan, alasannya, dan hak Anda.`,
    sections: ({ companyName, email, address, google }) => [
      {
        heading: 'Siapa Kami',
        content: (
          <p>
            {companyName} (&quot;Vanaila Digital&quot; atau &quot;kami&quot;) mengelola website di vanaila.com dan
            subdomainnya. Kami terdaftar di Indonesia dan kantor utama kami berada di {address}. Untuk pertanyaan
            tentang privasi, hubungi kami di <a href={`mailto:${email}`}>{email}</a>.
          </p>
        )
      },
      {
        heading: 'Informasi yang Kami Kumpulkan',
        content: (
          <>
            <p>
              Kami hanya mengumpulkan informasi yang diperlukan untuk memberikan layanan dan memperbaiki pengalaman
              Anda. Kami <strong>tidak</strong> menjual data Anda kepada pihak ketiga.
            </p>
            <p>
              <strong>Informasi yang Anda berikan langsung</strong>: saat Anda mengirim formulir kontak atau brief
              proyek, kami mengumpulkan nama, alamat email bisnis, nama perusahaan (jika diisi), jenis layanan yang
              diminati, dan gambaran proyek Anda.
            </p>
            <p>
              <strong>Data penggunaan yang terkumpul otomatis</strong>: saat Anda membuka website kami, sistem analitik
              di server kami sendiri mencatat alamat halaman yang dibuka, halaman asal Anda (referrer), parameter
              kampanye UTM (misalnya dari link email atau iklan), dan pengenal pengunjung acak yang disimpan di
              penyimpanan lokal browser Anda. Sistem analitik kami sendiri tidak memakai cookie dan tidak mengirim apa
              pun ke pihak lain.
            </p>
            {google ? (
              <p>
                <strong>Tag Google</strong>: kami juga memakai tag Google untuk melihat iklan dan halaman mana yang
                menghasilkan chat WhatsApp atau formulir kontak. Tag ini mengirim ke Google halaman yang Anda buka, data
                teknis tentang browser Anda, dan apakah Anda membuka WhatsApp atau mengirim formulir. Tulisan Anda tidak
                pernah dikirim. Google hanya menyimpan cookie di browser Anda jika Anda mengizinkannya.
              </p>
            ) : (
              <p>Tidak ada data yang dikirim ke platform analitik pihak ketiga seperti Google Analytics.</p>
            )}
            <p>
              <strong>Data teknis</strong>: server web kami menerima data permintaan HTTP standar, termasuk alamat IP,
              jenis browser, sistem operasi, dan waktu akses. Data ini hanya dipakai untuk pemantauan keamanan dan untuk
              menampilkan bahasa Indonesia lebih dulu bagi pengunjung dari Indonesia. Data ini tidak dihubungkan dengan
              identitas Anda.
            </p>
          </>
        )
      },
      {
        heading: 'Cara Kami Memakai Informasi Anda',
        content: (
          <>
            <p>Kami memakai informasi yang terkumpul untuk:</p>
            <ul>
              <li>Menjawab brief proyek atau pertanyaan Anda dan memberikan konsultasi</li>
              <li>Memahami halaman dan konten yang paling berguna bagi pengunjung</li>
              <li>Mengukur hasil kampanye pemasaran lewat parameter UTM</li>
              <li>Melindungi website kami dari akses tanpa izin dan penyalahgunaan</li>
              <li>Memenuhi kewajiban hukum yang berlaku bagi kami</li>
            </ul>
            <p>Kami tidak memakai data Anda untuk pengambilan keputusan otomatis atau pembuatan profil.</p>
          </>
        )
      },
      {
        heading: 'Dasar Hukum Pemrosesan (UU PDP / GDPR)',
        content: (
          <>
            <p>
              Aturan hukum yang berlaku bisa berbeda menurut lokasi Anda. Dasar hukum kami untuk memproses data pribadi
              adalah:
            </p>
            <ul>
              <li>
                <strong>Kebutuhan kontrak</strong>: untuk menjawab dan memenuhi permintaan proyek Anda
              </li>
              <li>
                <strong>Kepentingan yang sah</strong>: untuk menganalisis penggunaan website lewat analitik tanpa cookie
                di server kami sendiri dan melindungi sistem kami
              </li>
              <li>
                <strong>Kewajiban hukum</strong>: jika hukum yang berlaku mengharuskan kami menyimpan catatan tertentu
              </li>
            </ul>
            <p>
              Jika diperlukan, kami akan meminta persetujuan Anda. Anda bisa menarik persetujuan itu kapan saja dengan
              menghubungi kami.
            </p>
          </>
        )
      },
      {
        heading: 'Penyimpanan Data',
        content: (
          <>
            <p>
              Kiriman formulir kontak disimpan di database aman kami di Supabase (PostgreSQL), yang berjalan di
              infrastruktur di dalam atau melalui wilayah Uni Eropa dan Asia Tenggara. Kami menyimpan kiriman formulir
              paling lama 3 tahun untuk keperluan catatan bisnis dan pajak, lalu menghapusnya secara permanen.
            </p>
            <p>
              Catatan analitik (pengenal pengunjung dan sesi) dianonimkan dan disimpan paling lama 12 bulan supaya kami
              bisa melihat tren penggunaan dari waktu ke waktu.
            </p>
          </>
        )
      },
      {
        heading: 'Cookie dan Penyimpanan Lokal',
        content: (
          <>
            <p>
              {google ? (
                <>
                  Google dapat memasang cookie untuk mengukur iklan dan kunjungan, tetapi hanya setelah Anda
                  mengizinkannya. Sebelum itu, dan jika Anda menolak, Google menerima pengukuran terbatas tanpa cookie.
                </>
              ) : (
                <>
                  Website kami <strong>tidak</strong> memakai cookie pelacak.
                </>
              )}{' '}
              Kami memakai <code>localStorage</code> di browser untuk menyimpan pengenal pengunjung acak, yang membantu
              kami menghitung pengunjung unik tanpa mengenali Anda secara pribadi. Pengenal ini tidak bisa dipakai untuk
              mengetahui identitas Anda.
            </p>
            {google ? <CookieChoiceButton /> : null}
            <p>
              Kami dapat memasang cookie sesi untuk pengguna admin yang masuk ke panel admin. Cookie ini hanya untuk
              fungsi login dan tidak dipakai untuk pelacakan.
            </p>
            <p>
              Google Fonts dimuat lewat server kami sendiri, jadi browser Anda tidak menghubungi server Google secara
              langsung.
            </p>
          </>
        )
      },
      {
        heading: 'Layanan Pihak Ketiga',
        content: (
          <>
            <p>
              Kami memakai sesedikit mungkin layanan pihak ketiga. Layanan berikut dapat memproses data sebagai bagian
              dari layanannya:
            </p>
            <ul>
              <li>
                <strong>Supabase</strong>: hosting database dan penyimpanan media. Data formulir kontak Anda disimpan di
                sini. Supabase mematuhi GDPR dan data diproses berdasarkan Perjanjian Pemrosesan Data.
              </li>
              <li>
                <strong>Hostinger / penyedia hosting</strong>: infrastruktur server untuk menjalankan website.
              </li>
              {google ? (
                <li>
                  <strong>Google Ads dan Google Analytics</strong>: mengukur iklan dan kunjungan kami. Google menangani
                  data ini menurut{' '}
                  <a href="https://policies.google.com/technologies/partner-sites?hl=id">ketentuan privasinya sendiri</a>.
                </li>
              ) : null}
            </ul>
            <p>
              {google
                ? 'Kami tidak memakai Facebook Pixel, Hotjar, atau Intercom.'
                : 'Kami tidak memasang Facebook Pixel, Google Analytics, Hotjar, Intercom, atau pelacak jaringan iklan apa pun.'}
            </p>
          </>
        )
      },
      {
        heading: 'Hak Anda',
        content: (
          <>
            <p>Bergantung pada hukum di tempat Anda, Anda dapat memiliki hak berikut atas data pribadi Anda:</p>
            <ul>
              <li>
                <strong>Hak akses</strong>: meminta salinan data pribadi Anda yang kami simpan
              </li>
              <li>
                <strong>Hak perbaikan</strong>: meminta kami membetulkan data yang tidak akurat
              </li>
              <li>
                <strong>Hak penghapusan</strong>: meminta data pribadi Anda dihapus jika tidak ada lagi alasan yang sah
                untuk menyimpannya
              </li>
              <li>
                <strong>Hak pembatasan pemrosesan</strong>: meminta kami menghentikan sementara pemrosesan data Anda
              </li>
              <li>
                <strong>Hak portabilitas data</strong>: menerima data Anda dalam format yang bisa dibaca mesin
              </li>
              <li>
                <strong>Hak keberatan</strong>: menolak pemrosesan yang didasarkan pada kepentingan yang sah
              </li>
            </ul>
            <p>
              Untuk memakai hak-hak ini, kirim email ke <a href={`mailto:${email}`}>{email}</a>. Kami akan menjawab dalam
              30 hari. Bagi penduduk Indonesia, hak-hak ini diakui dalam UU PDP (Undang-Undang Nomor 27 Tahun 2022
              tentang Pelindungan Data Pribadi).
            </p>
          </>
        )
      },
      {
        heading: 'Privasi Anak',
        content: (
          <p>
            Website dan layanan kami tidak ditujukan untuk anak di bawah 16 tahun. Kami tidak dengan sengaja
            mengumpulkan data pribadi anak. Jika Anda merasa kami tidak sengaja mengumpulkannya, segera hubungi kami.
          </p>
        )
      },
      {
        heading: 'Perubahan Kebijakan Ini',
        content: (
          <p>
            Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu. Tanggal berlaku di bagian atas halaman ini
            akan ikut diperbarui. Kami menyarankan Anda memeriksa halaman ini secara berkala. Jika Anda tetap memakai
            website kami setelah ada pembaruan, Anda dianggap menyetujui kebijakan yang baru.
          </p>
        )
      },
      {
        heading: 'Kontak dan Pengaduan',
        content: (
          <>
            <p>Untuk pertanyaan, permintaan data, atau pengaduan tentang privasi, hubungi pengendali data kami:</p>
            <p>
              <strong>{companyName}</strong>
              <br />
              {address}
              <br />
              Email: <a href={`mailto:${email}`}>{email}</a>
            </p>
            <p>
              Jika Anda berada di Uni Eropa dan tidak puas dengan jawaban kami, Anda berhak mengajukan pengaduan ke
              otoritas perlindungan data setempat.
            </p>
          </>
        )
      }
    ]
  }
});
