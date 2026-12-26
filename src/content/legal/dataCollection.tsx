import { LegalTable } from '@/components/pages/LegalPageLayout';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

export const dataCollectionCopy = defineCopy<LegalCopy>({
  en: {
    seo: {
      title: 'Data Collection | Vanaila',
      description:
        'A plain-language summary of exactly what data Vanaila Digital collects, where it goes, and how long it is kept.'
    },
    title: 'Data Collection',
    subtitle: () =>
      'A plain-language summary of exactly what data we collect when you visit this website, why we collect it, and how long we keep it — with no jargon.',
    sections: ({ companyName, email, google }) => [
      {
        heading: 'Our Approach',
        content: (
          <>
            <p>
              We collect as little data as possible. We do not use social media pixels or
              behavioural profiling tools
              {google ? ', and we use one outside tool: Google’s tag, to measure our ads and visits' : ', and no third-party advertising trackers'}.
              What we collect ourselves is either something you actively give us, or anonymised technical data that
              helps us understand how our website performs.
            </p>
            <p>
              {google ? (
                <>
                  <strong>Google&apos;s tag.</strong> It tells Google which page you visit and whether
                  you opened WhatsApp or sent a form, never what you typed. Google sets cookies only
                  if you allow them.
                  <br />
                  <strong>Our own analytics.</strong> No cookies; they use
                </>
              ) : (
                <>
                  <strong>No third-party tracking.</strong> No Google Analytics, no Facebook Pixel,
                  no Hotjar, no ad network cookies.
                  <br />
                  <strong>No tracking cookies.</strong> Our analytics do not use cookies; they use
                </>
              )}{' '}
              browser localStorage with a random identifier.
              <br />
              <strong>No data selling.</strong> Your information is never sold or shared with
              advertisers.
            </p>
          </>
        )
      },
      {
        heading: 'Contact Form Data',
        content: (
          <>
            <p>
              When you submit a project brief or contact form, we collect and store the
              following fields:
            </p>
            <LegalTable label="Contact form fields">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>What it is</th>
                  <th>Required</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Name', 'Your full name or company name', 'Yes'],
                  ['Email address', 'Your business or personal email', 'Yes'],
                  ['Company name', 'Your organisation (optional on some forms)', 'No'],
                  ['Service category', 'Which service you are interested in', 'Yes'],
                  ['Project overview', 'Description of your project goals', 'Yes'],
                ].map(([field, desc, req]) => (
                  <tr key={field}>
                    <td>{field}</td>
                    <td>{desc}</td>
                    <td>
                      {req}
                    </td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              <strong>Where it goes:</strong> Stored in our secure PostgreSQL database (Supabase).
              Only our team can access it.
              <br />
              <strong>How long we keep it:</strong> Up to 3 years for business records, then permanently deleted.
              <br />
              <strong>Why we collect it:</strong> To respond to your enquiry and discuss your project.
            </p>
          </>
        )
      },
      {
        heading: 'Website Analytics',
        content: (
          <>
            <p>
              Every page you visit on our website is recorded by our self-hosted analytics
              system. Here is exactly what is captured:
            </p>
            <LegalTable label="What our analytics record">
              <thead>
                <tr>
                  <th>Data point</th>
                  <th>What it is</th>
                  <th>Identifies you?</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Page URL', 'The address of the page you visited', 'No'],
                  ['HTTP referrer', 'The URL of the page you came from', 'No'],
                  ['UTM parameters', 'Campaign tags from email or ad links (e.g. utm_source)', 'No'],
                  ['Visitor ID', 'A random UUID stored in your browser localStorage — not linked to your identity', 'No'],
                  ['Session ID', 'A random UUID for the current browser session (erased when you close the tab)', 'No'],
                  ['CTA clicks', 'Which call-to-action buttons you clicked', 'No'],
                ].map(([field, desc, identifies]) => (
                  <tr key={field}>
                    <td>{field}</td>
                    <td>{desc}</td>
                    <td>
                      {identifies}
                    </td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              <strong>Where it goes:</strong> Our own database — no third-party analytics service receives this data.
              <br />
              <strong>How long we keep it:</strong> Up to 12 months, then deleted.
              <br />
              <strong>No cookies used.</strong> The visitor ID lives only in your browser&apos;s localStorage and
              is never transmitted to other sites.
            </p>
          </>
        )
      },
      {
        heading: 'Browser Local Storage',
        content: (
          <>
            <p>We write the following entries to your browser&apos;s storage:</p>
            <LegalTable label="Browser storage entries" wide>
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Storage type</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['cms.analytics.visitorId', 'localStorage (persists across sessions)', 'Counts unique visitors — random UUID, cannot identify you personally'],
                  ['cms.analytics.sessionId', 'sessionStorage (erased on tab close)', 'Groups page views within a single visit'],
                  ['cms.analytics.tracked.*', 'sessionStorage', 'Prevents counting the same page twice in one session'],
                  ...(google ? [['cms.google.consent', 'localStorage', 'Remembers whether you allowed Google cookies']] : [])
                ].map(([key, storage, purpose]) => (
                  <tr key={key}>
                    <td>{key}</td>
                    <td>{storage}</td>
                    <td>{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              You can clear these at any time by clearing your browser&apos;s site data or local
              storage for vanaila.com. Doing so will not affect your access to any part of the
              website.
            </p>
          </>
        )
      },
      {
        heading: 'Fonts and Static Assets',
        content: (
          <p>
            This website uses Google Fonts (Sora, Playfair Display, Inter Tight, Instrument
            Serif, JetBrains Mono). The font files are downloaded and served from our own server
            via Next.js font optimisation — your browser does not make any direct requests to
            Google&apos;s servers. Google cannot track your visit through fonts on this site.
          </p>
        )
      },
      {
        heading: 'Server Logs',
        content: (
          <p>
            Our web host&apos;s server automatically logs standard HTTP request metadata: your IP
            address, browser user agent, date and time, and requested URL. These logs are used
            solely for security monitoring and infrastructure diagnostics, are not linked to
            your identity, and are typically purged within 30 days by our hosting provider.
          </p>
        )
      },
      {
        heading: 'Data We Do Not Collect',
        content: (
          <>
            <p>To be explicit, we do <strong>not</strong> collect or process:</p>
            <ul>
              <li>Financial or payment information (we have no payment forms)</li>
              <li>Social media profile data or login credentials</li>
              <li>Location data beyond what may appear in your IP address in server logs</li>
              <li>Biometric or health data</li>
              <li>Data from children under 16</li>
              <li>Information from third-party data brokers</li>
            </ul>
          </>
        )
      },
      {
        heading: 'Your Control Over Your Data',
        content: (
          <>
            <p>You have the following options:</p>
            <ul>
              <li>
                <strong>Clear localStorage</strong> — removes your visitor ID. In your browser
                developer tools under Application → Local Storage → vanaila.com.
              </li>
              <li>
                <strong>Request deletion of contact data</strong> — email{' '}
                <a href={`mailto:${email}`}>
                  {email}
                </a>{' '}
                with the subject &quot;Data deletion request&quot; and we will remove your
                submission records within 30 days.
              </li>
              <li>
                <strong>Access your data</strong> — email us and we will send you a copy of any
                personal data we hold about you.
              </li>
            </ul>
          </>
        )
      },
      {
        heading: 'Applicable Regulations',
        content: (
          <>
            <p>
              We have designed our data practices to comply with the following frameworks:
            </p>
            <ul>
              <li>
                <strong>UU PDP (Indonesia)</strong> — Undang-Undang Perlindungan Data Pribadi No.
                27 Tahun 2022. As an Indonesian-registered company, this is our primary regulatory
                framework.
              </li>
              <li>
                <strong>GDPR (European Union)</strong> — General Data Protection Regulation. We
                apply GDPR-equivalent practices for all visitors regardless of location.
              </li>
              <li>
                <strong>PDPA (Thailand / ASEAN)</strong> — Personal Data Protection Act and
                similar ASEAN data protection laws where applicable.
              </li>
            </ul>
            <p>
              Questions or regulatory enquiries may be directed to{' '}
              <a href={`mailto:${email}`}>
                {email}
              </a>
              . We are {companyName}, registered in Indonesia.
            </p>
          </>
        )
      }
    ]
  },
  id: {
    seo: {
      title: 'Pengumpulan Data | Vanaila',
      description:
        'Ringkasan dengan bahasa sederhana: data apa yang dikumpulkan Vanaila Digital, ke mana perginya, dan berapa lama disimpan.'
    },
    title: 'Pengumpulan Data',
    subtitle: () =>
      'Ringkasan dengan bahasa sederhana tentang data yang kami kumpulkan saat Anda membuka website ini, alasannya, dan berapa lama kami menyimpannya.',
    sections: ({ companyName, email, google }) => [
      {
        heading: 'Cara Kami Bekerja',
        content: (
          <>
            <p>
              Kami mengumpulkan data sesedikit mungkin. Kami tidak memakai piksel media sosial atau alat pembuat profil
              perilaku
              {google
                ? ', dan hanya memakai satu alat dari luar: tag Google, untuk mengukur iklan dan kunjungan kami'
                : ', dan tidak memakai pelacak iklan pihak ketiga'}
              . Yang kami kumpulkan sendiri hanyalah hal yang Anda berikan dengan sengaja, atau data teknis anonim yang
              membantu kami memahami kinerja website.
            </p>
            <p>
              {google ? (
                <>
                  <strong>Tag Google.</strong> Tag ini memberi tahu Google halaman yang Anda buka dan apakah Anda membuka
                  WhatsApp atau mengirim formulir, bukan apa yang Anda tulis. Google memasang cookie hanya jika Anda
                  mengizinkannya.
                  <br />
                  <strong>Analitik kami sendiri.</strong> Tanpa cookie; analitik ini memakai
                </>
              ) : (
                <>
                  <strong>Tanpa pelacakan pihak ketiga.</strong> Tidak ada Google Analytics, Facebook Pixel, Hotjar, atau
                  cookie jaringan iklan.
                  <br />
                  <strong>Tanpa cookie pelacak.</strong> Analitik kami tidak memakai cookie; analitik ini memakai
                </>
              )}{' '}
              localStorage di browser dengan pengenal acak.
              <br />
              <strong>Data tidak dijual.</strong> Informasi Anda tidak pernah dijual atau dibagikan kepada pengiklan.
            </p>
          </>
        )
      },
      {
        heading: 'Data Formulir Kontak',
        content: (
          <>
            <p>Saat Anda mengirim brief proyek atau formulir kontak, kami mengumpulkan dan menyimpan kolom berikut:</p>
            <LegalTable label="Kolom formulir kontak">
              <thead>
                <tr>
                  <th>Kolom</th>
                  <th>Isinya</th>
                  <th>Wajib</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Nama', 'Nama lengkap Anda atau nama perusahaan', 'Ya'],
                  ['Alamat email', 'Email bisnis atau pribadi Anda', 'Ya'],
                  ['Nama perusahaan', 'Organisasi Anda (opsional di beberapa formulir)', 'Tidak'],
                  ['Jenis layanan', 'Layanan yang Anda minati', 'Ya'],
                  ['Gambaran proyek', 'Penjelasan tujuan proyek Anda', 'Ya']
                ].map(([field, desc, req]) => (
                  <tr key={field}>
                    <td>{field}</td>
                    <td>{desc}</td>
                    <td>{req}</td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              <strong>Ke mana perginya:</strong> Disimpan di database PostgreSQL kami yang aman (Supabase). Hanya tim
              kami yang bisa membukanya.
              <br />
              <strong>Berapa lama disimpan:</strong> Paling lama 3 tahun untuk catatan bisnis, lalu dihapus permanen.
              <br />
              <strong>Mengapa dikumpulkan:</strong> Untuk menjawab pertanyaan Anda dan membahas proyeknya.
            </p>
          </>
        )
      },
      {
        heading: 'Analitik Website',
        content: (
          <>
            <p>
              Setiap halaman yang Anda buka di website kami dicatat oleh sistem analitik di server kami sendiri. Ini yang
              dicatat:
            </p>
            <LegalTable label="Yang dicatat analitik kami">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Isinya</th>
                  <th>Mengenali Anda?</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Alamat halaman', 'Alamat halaman yang Anda buka', 'Tidak'],
                  ['Halaman asal', 'Alamat halaman sebelum Anda datang (HTTP referrer)', 'Tidak'],
                  ['Parameter UTM', 'Penanda kampanye dari link email atau iklan (misalnya utm_source)', 'Tidak'],
                  ['ID pengunjung', 'UUID acak di localStorage browser Anda, tidak dihubungkan dengan identitas Anda', 'Tidak'],
                  ['ID sesi', 'UUID acak untuk sesi browser saat ini (terhapus saat tab ditutup)', 'Tidak'],
                  ['Klik tombol', 'Tombol ajakan yang Anda klik', 'Tidak']
                ].map(([field, desc, identifies]) => (
                  <tr key={field}>
                    <td>{field}</td>
                    <td>{desc}</td>
                    <td>{identifies}</td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              <strong>Ke mana perginya:</strong> Database kami sendiri. Tidak ada layanan analitik pihak ketiga yang
              menerima data ini.
              <br />
              <strong>Berapa lama disimpan:</strong> Paling lama 12 bulan, lalu dihapus.
              <br />
              <strong>Tanpa cookie.</strong> ID pengunjung hanya ada di localStorage browser Anda dan tidak pernah dikirim
              ke website lain.
            </p>
          </>
        )
      },
      {
        heading: 'Penyimpanan Lokal Browser',
        content: (
          <>
            <p>Kami menulis data berikut ke penyimpanan browser Anda:</p>
            <LegalTable label="Data di penyimpanan browser" wide>
              <thead>
                <tr>
                  <th>Kunci</th>
                  <th>Jenis penyimpanan</th>
                  <th>Kegunaan</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['cms.analytics.visitorId', 'localStorage (tetap ada antarsesi)', 'Menghitung pengunjung unik dengan UUID acak yang tidak bisa mengenali Anda'],
                  ['cms.analytics.sessionId', 'sessionStorage (terhapus saat tab ditutup)', 'Mengelompokkan halaman yang dibuka dalam satu kunjungan'],
                  ['cms.analytics.tracked.*', 'sessionStorage', 'Mencegah halaman yang sama dihitung dua kali dalam satu sesi'],
                  ...(google ? [['cms.google.consent', 'localStorage', 'Mengingat apakah Anda mengizinkan cookie Google']] : [])
                ].map(([key, storage, purpose]) => (
                  <tr key={key}>
                    <td>{key}</td>
                    <td>{storage}</td>
                    <td>{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </LegalTable>
            <p>
              Anda bisa menghapusnya kapan saja dengan menghapus data situs atau penyimpanan lokal browser untuk
              vanaila.com. Akses Anda ke website tidak akan terpengaruh.
            </p>
          </>
        )
      },
      {
        heading: 'Font dan File Statis',
        content: (
          <p>
            Website ini memakai Google Fonts (Sora, Playfair Display, Inter Tight, Instrument Serif, JetBrains Mono). File
            fontnya diunduh dan disajikan dari server kami sendiri lewat optimasi font Next.js, jadi browser Anda tidak
            menghubungi server Google secara langsung. Google tidak bisa melacak kunjungan Anda lewat font di situs ini.
          </p>
        )
      },
      {
        heading: 'Log Server',
        content: (
          <p>
            Server penyedia hosting kami otomatis mencatat data permintaan HTTP standar: alamat IP, user agent browser,
            tanggal dan waktu, serta alamat yang diminta. Log ini hanya dipakai untuk pemantauan keamanan dan pemeriksaan
            infrastruktur, tidak dihubungkan dengan identitas Anda, dan biasanya dihapus dalam 30 hari oleh penyedia
            hosting kami.
          </p>
        )
      },
      {
        heading: 'Data yang Tidak Kami Kumpulkan',
        content: (
          <>
            <p>
              Supaya jelas, kami <strong>tidak</strong> mengumpulkan atau memproses:
            </p>
            <ul>
              <li>Informasi keuangan atau pembayaran (kami tidak punya formulir pembayaran)</li>
              <li>Data profil media sosial atau data login</li>
              <li>Data lokasi selain yang mungkin terlihat dari alamat IP di log server</li>
              <li>Data biometrik atau kesehatan</li>
              <li>Data anak di bawah 16 tahun</li>
              <li>Informasi dari penjual data pihak ketiga</li>
            </ul>
          </>
        )
      },
      {
        heading: 'Kendali Anda atas Data Anda',
        content: (
          <>
            <p>Anda punya pilihan berikut:</p>
            <ul>
              <li>
                <strong>Hapus localStorage</strong>: ini menghapus ID pengunjung Anda. Caranya lewat developer tools
                browser, di Application → Local Storage → vanaila.com.
              </li>
              <li>
                <strong>Minta data kontak dihapus</strong>: kirim email ke <a href={`mailto:${email}`}>{email}</a> dengan
                subjek &quot;Permintaan hapus data&quot;, dan kami menghapus kiriman Anda dalam 30 hari.
              </li>
              <li>
                <strong>Lihat data Anda</strong>: kirim email kepada kami, dan kami mengirimkan salinan data pribadi Anda
                yang kami simpan.
              </li>
            </ul>
          </>
        )
      },
      {
        heading: 'Peraturan yang Berlaku',
        content: (
          <>
            <p>Kami merancang cara kami menangani data agar mematuhi aturan berikut:</p>
            <ul>
              <li>
                <strong>UU PDP (Indonesia)</strong>: Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
                Sebagai perusahaan yang terdaftar di Indonesia, inilah aturan utama kami.
              </li>
              <li>
                <strong>GDPR (Uni Eropa)</strong>: General Data Protection Regulation. Kami menerapkan praktik yang setara
                dengan GDPR untuk semua pengunjung, dari mana pun asalnya.
              </li>
              <li>
                <strong>PDPA (Thailand / ASEAN)</strong>: Personal Data Protection Act dan aturan perlindungan data ASEAN
                sejenis jika berlaku.
              </li>
            </ul>
            <p>
              Pertanyaan tentang peraturan ini bisa dikirim ke <a href={`mailto:${email}`}>{email}</a>. Kami adalah{' '}
              {companyName}, terdaftar di Indonesia.
            </p>
          </>
        )
      }
    ]
  }
});
