import { Link } from '@/i18n/navigation';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

export const termsCopy = defineCopy<LegalCopy>({
  en: {
    seo: {
      title: 'Terms of Service | Vanaila',
      description:
        'Read the terms and conditions governing your use of the Vanaila Digital website and services.'
    },
    title: 'Terms of Service',
    subtitle: (companyName) =>
      `These terms govern your access to and use of the Vanaila Digital website and any services offered by ${companyName}.`,
    sections: ({ companyName, email, address }) => [
      {
        heading: 'Agreement to Terms',
        content: (
          <p>
            By using the Vanaila Digital website (vanaila.com), submitting a project enquiry or
            creating an account, you agree to these Terms of Service. How we handle personal data is
            described in our <Link href="/privacy-policy">Privacy Policy</Link>. If you do not agree
            with these Terms, please do not use this website. These Terms constitute a legally
            binding agreement between you and {companyName} (&quot;Vanaila Digital&quot;,
            &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
          </p>
        )
      },
      {
        heading: 'Use of the Website',
        content: (
          <>
            <p>You agree to use this website only for lawful purposes and in a manner that:</p>
            <ul>
              <li>Does not violate applicable local, national, or international laws or regulations</li>
              <li>Does not transmit unsolicited promotional or commercial content (spam)</li>
              <li>Does not attempt to gain unauthorised access to any part of the website or its underlying systems</li>
              <li>Does not interfere with, disrupt, or damage the availability or performance of the website</li>
              <li>Does not reproduce, distribute, or create derivative works of our content without written permission</li>
            </ul>
          </>
        )
      },
      {
        heading: 'Services and Enquiries',
        content: (
          <>
            <p>
              Submitting a contact form or project brief constitutes an enquiry, not a binding
              contract. A contract for services is formed only when both parties have signed a
              written service agreement or statement of work.
            </p>
            <p>
              We reserve the right to decline any enquiry at our discretion without obligation to
              provide a reason. We are under no obligation to accept or act upon any enquiry
              received through this website.
            </p>
            <p>
              Prices, timelines, and deliverables discussed for a project are indicative only and
              subject to a formal written agreement. Wedding invitations have a fixed price and
              their own rules, described below.
            </p>
          </>
        )
      },
      {
        heading: 'Accounts',
        content: (
          <ul>
            <li>You must be at least 18 years old to create an account</li>
            <li>Give your real name, email address and WhatsApp number, because we use them to reach you about your order</li>
            <li>Keep your password to yourself, and tell us at once if someone else may know it</li>
            <li>We may block an account that is used against these Terms, for example to flood the service or to mislead people</li>
            <li>You can delete your account at any time under <Link href="/my-invitations">My invitations</Link></li>
          </ul>
        )
      },
      {
        heading: 'Wedding Invitations',
        content: (
          <>
            <ul>
              <li>Filling in and previewing an invitation is free. The price of each package is shown before you order. We add a unique code of at most Rp 999 to it, so we recognise your payment</li>
              <li>We publish the invitation after we have received your payment. You see how to pay after ordering, or we arrange it on WhatsApp</li>
              <li>Once published, names and dates are fixed. Contact us if one of them is wrong. You can still change the rest</li>
              <li>The invitation stays online for the period of your package</li>
              <li>Each guest link carries a fixed name and number of seats. Someone who receives a forwarded link can open it, so ask guests to keep theirs to themselves</li>
              <li>If you cancel before we publish, we return everything you paid within 14 days. If a published invitation does not work as described, tell us: we repair it, and if we cannot, we return your money</li>
              <li>A draft that is not paid for and not changed for 12 months is deleted</li>
              <li>If you upload a song, you confirm that you may use it and you are responsible for it. We remove it after a justified complaint. The melodies we offer cost no licence fee</li>
              <li>Guests who send a photo from the photobooth send only photos of people who agree. Parents decide for their children. Photos that are unlawful or hurtful can be removed</li>
            </ul>
            <p>
              You are responsible for what you put in the invitation. Only add photos, names, telephone numbers and bank
              details that you may use and share. Tell your guests that you use our service for the guest list. We handle
              guest data only to run your invitation.
            </p>
            <p>
              To carry out this agreement we use your name, email and WhatsApp number to run your account and reach you about
              your order, and what you enter to make the invitation. Without these we cannot make it. What you put in the
              invitation is seen by everyone who has a guest link. The companies that help us, how long we keep data and your
              rights are in the <Link href="/privacy-policy">Privacy Policy</Link>. We guarantee that we handle your data and
              your rights according to the law on personal data protection.
            </p>
            <p>
              We may take an invitation offline when it breaks the law, misleads people or uses someone else&apos;s work
              or data without permission.
            </p>
          </>
        )
      },
      {
        heading: 'Intellectual Property',
        content: (
          <>
            <p>
              All content on this website — including but not limited to text, graphics, logos,
              icons, images, audio clips, case studies, and code — is the property of{' '}
              {companyName} or its content suppliers and is protected by Indonesian and international
              intellectual property laws. What you upload yourself, such as photos and texts for an
              invitation, stays yours. You only allow us to store and show it for the service you use.
            </p>
            <p>
              You may view, download, and print pages from this website for your personal,
              non-commercial use, provided you retain all copyright and proprietary notices.
            </p>
            <p>
              You may not use our name, logo, or brand marks without prior written consent.
            </p>
          </>
        )
      },
      {
        heading: 'Client Work and Portfolio',
        content: (
          <p>
            Unless otherwise agreed in writing, we reserve the right to display work completed
            for clients in our portfolio and marketing materials. If you do not wish for your
            project to be featured, please notify us in writing before project commencement or
            in your service agreement. This does not apply to wedding invitations: we never show
            yours without asking you.
          </p>
        )
      },
      {
        heading: 'Disclaimers and Limitation of Liability',
        content: (
          <>
            <p>
              This website and its content are provided &quot;as is&quot; without any warranties,
              express or implied, including but not limited to fitness for a particular purpose,
              accuracy, or non-infringement.
            </p>
            <p>
              To the fullest extent permitted by applicable law, {companyName} shall not be
              liable for any indirect, incidental, special, or consequential damages arising from
              your use of or inability to use this website, including but not limited to loss of
              profits, data, or business opportunities.
            </p>
            <p>
              Our total liability for any claim arising out of or relating to this website shall
              not exceed the amount paid by you to us in the three months prior to the claim, or
              IDR 1,000,000 (one million rupiah), whichever is greater.
            </p>
            <p>
              These limits do not apply to intent, gross negligence or anything the law does not let us limit. If you are a
              consumer, you keep all rights that consumer protection law gives you, including compensation and refunds.
            </p>
          </>
        )
      },
      {
        heading: 'Third-Party Links',
        content: (
          <p>
            Our website may contain links to third-party websites. These links are provided for
            your convenience only. We have no control over the content of those sites and accept
            no responsibility for them or for any loss or damage that may arise from your use of
            them. Visiting linked sites is at your own risk.
          </p>
        )
      },
      {
        heading: 'Privacy',
        content: (
          <p>
            Our <Link href="/privacy-policy">Privacy Policy</Link> describes which personal data we
            handle and why. Using the website does not count as permission for statistics or
            marketing: we ask for that separately, and you can{' '}
            <Link href="/cookie-policy">change your answer</Link> at any time.
          </p>
        )
      },
      {
        heading: 'Governing Law and Jurisdiction',
        content: (
          <p>
            These Terms are governed by and construed in accordance with the laws of the Republic
            of Indonesia. Any disputes arising from these Terms or your use of our website shall
            be subject to the exclusive jurisdiction of the courts of Indonesia. Consumers may also
            use the ways consumer protection law gives them, such as the consumer dispute body (BPSK) or
            the court where they live.
          </p>
        )
      },
      {
        heading: 'Changes to These Terms',
        content: (
          <p>
            We may revise these Terms for the future by updating this page and the date at the top. What you
            already ordered keeps the Terms that applied when you ordered it. If a change matters to your
            account, we tell you by email or WhatsApp before it starts, and you can delete your account if you
            do not agree.
          </p>
        )
      },
      {
        heading: 'Contact Us',
        content: (
          <>
            <p>
              If you have any questions about these Terms of Service, please contact us:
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
          </>
        )
      }
    ]
  },
  id: {
    seo: {
      title: 'Ketentuan Layanan | Vanaila',
      description: 'Baca syarat dan ketentuan yang mengatur pemakaian website dan layanan Vanaila Digital.'
    },
    title: 'Ketentuan Layanan',
    subtitle: (companyName) =>
      `Ketentuan ini mengatur akses dan pemakaian website Vanaila Digital serta layanan apa pun yang ditawarkan oleh ${companyName}.`,
    sections: ({ companyName, email, address }) => [
      {
        heading: 'Persetujuan terhadap Ketentuan',
        content: (
          <p>
            Dengan memakai website Vanaila Digital (vanaila.com), mengirim permintaan proyek, atau membuat akun, Anda
            menyetujui Ketentuan Layanan ini. Cara kami menangani data pribadi dijelaskan dalam{' '}
            <Link href="/privacy-policy">Kebijakan Privasi</Link>. Jika Anda tidak menyetujui Ketentuan ini, mohon jangan
            memakai website ini. Ketentuan ini merupakan perjanjian yang mengikat secara hukum
            antara Anda dan {companyName} (&quot;Vanaila Digital&quot; atau &quot;kami&quot;).
          </p>
        )
      },
      {
        heading: 'Pemakaian Website',
        content: (
          <>
            <p>Anda setuju memakai website ini hanya untuk tujuan yang sah dan dengan cara yang:</p>
            <ul>
              <li>Tidak melanggar hukum atau peraturan setempat, nasional, atau internasional yang berlaku</li>
              <li>Tidak mengirim konten promosi atau komersial yang tidak diminta (spam)</li>
              <li>Tidak mencoba masuk tanpa izin ke bagian mana pun dari website atau sistem di baliknya</li>
              <li>Tidak mengganggu, menghambat, atau merusak ketersediaan maupun kinerja website</li>
              <li>Tidak menyalin, menyebarkan, atau membuat karya turunan dari konten kami tanpa izin tertulis</li>
            </ul>
          </>
        )
      },
      {
        heading: 'Layanan dan Permintaan',
        content: (
          <>
            <p>
              Mengirim formulir kontak atau brief proyek adalah permintaan informasi, bukan kontrak yang mengikat. Kontrak
              layanan baru terbentuk setelah kedua pihak menandatangani perjanjian layanan atau lingkup pekerjaan (SOW)
              tertulis.
            </p>
            <p>
              Kami berhak menolak permintaan apa pun menurut pertimbangan kami tanpa wajib memberikan alasan. Kami tidak
              wajib menerima atau menindaklanjuti permintaan yang masuk lewat website ini.
            </p>
            <p>
              Harga, jadwal, dan hasil kerja yang dibahas untuk sebuah proyek hanya perkiraan dan bergantung pada
              perjanjian tertulis yang resmi. Undangan pernikahan punya harga tetap dan aturannya sendiri, dijelaskan di
              bawah.
            </p>
          </>
        )
      },
      {
        heading: 'Akun',
        content: (
          <ul>
            <li>Anda harus berusia minimal 18 tahun untuk membuat akun</li>
            <li>Isi nama, alamat email, dan nomor WhatsApp yang benar, karena kami memakainya untuk menghubungi Anda tentang pesanan</li>
            <li>Rahasiakan kata sandi Anda, dan segera beri tahu kami jika mungkin diketahui orang lain</li>
            <li>Kami dapat memblokir akun yang dipakai melanggar Ketentuan ini, misalnya untuk membanjiri layanan atau menyesatkan orang</li>
            <li>Anda bisa menghapus akun kapan saja di <Link href="/my-invitations">Undangan saya</Link></li>
          </ul>
        )
      },
      {
        heading: 'Undangan Pernikahan',
        content: (
          <>
            <ul>
              <li>Mengisi dan melihat pratinjau undangan gratis. Harga setiap paket tampil sebelum Anda memesan. Harga itu kami tambah kode unik paling banyak Rp 999 agar pembayaran Anda mudah dikenali</li>
              <li>Kami menerbitkan undangan setelah pembayaran Anda kami terima. Cara pembayaran tampil setelah Anda memesan, atau diatur lewat WhatsApp</li>
              <li>Setelah terbit, nama dan tanggal tidak bisa diubah. Hubungi kami jika ada yang salah. Bagian lain tetap bisa Anda ubah</li>
              <li>Undangan online selama masa paket Anda</li>
              <li>Setiap tautan tamu memuat nama dan jumlah kursi yang tetap. Orang yang menerima terusan tautan bisa membukanya, jadi mintalah tamu tidak membagikannya</li>
              <li>Jika Anda membatalkan sebelum undangan terbit, semua pembayaran Anda kami kembalikan dalam 14 hari. Jika undangan yang sudah terbit tidak berjalan seperti yang dijelaskan, beri tahu kami: kami perbaiki, dan jika tidak bisa, uang Anda kami kembalikan</li>
              <li>Draf yang belum dibayar dan tidak diubah selama 12 bulan akan dihapus</li>
              <li>Jika Anda mengunggah lagu, Anda menyatakan boleh memakainya dan bertanggung jawab atasnya. Kami menghapusnya setelah ada keluhan yang beralasan. Melodi yang kami sediakan tanpa biaya lisensi</li>
              <li>Tamu yang mengirim foto dari photobooth hanya mengirim foto orang yang setuju. Untuk anak, orang tuanya yang memutuskan. Foto yang melanggar hukum atau menyakiti orang lain dapat dihapus</li>
            </ul>
            <p>
              Anda bertanggung jawab atas isi undangan. Masukkan hanya foto, nama, nomor telepon, dan rekening yang boleh
              Anda pakai dan bagikan. Beri tahu tamu bahwa Anda memakai layanan kami untuk daftar tamu. Data tamu kami
              tangani hanya untuk menjalankan undangan Anda.
            </p>
            <p>
              Untuk menjalankan perjanjian ini, kami memakai nama, email, dan nomor WhatsApp Anda untuk akun dan urusan
              pesanan, serta yang Anda isi untuk membuat undangannya. Tanpa data itu kami tidak bisa membuatnya. Isi undangan
              terlihat oleh semua orang yang memegang tautan tamu. Perusahaan yang membantu kami, masa penyimpanan, dan hak
              Anda ada di <Link href="/privacy-policy">Kebijakan Privasi</Link>. Kami menjamin data dan hak Anda ditangani
              sesuai dengan hukum pelindungan data pribadi.
            </p>
            <p>
              Kami dapat menurunkan undangan yang melanggar hukum, menyesatkan orang, atau memakai karya atau data orang
              lain tanpa izin.
            </p>
          </>
        )
      },
      {
        heading: 'Kekayaan Intelektual',
        content: (
          <>
            <p>
              Semua konten di website ini, termasuk tetapi tidak terbatas pada teks, grafis, logo, ikon, gambar, klip
              audio, studi kasus, dan kode, adalah milik {companyName} atau pemasok kontennya dan dilindungi oleh hukum
              kekayaan intelektual Indonesia dan internasional. Yang Anda unggah sendiri, seperti foto dan teks undangan,
              tetap milik Anda. Anda hanya mengizinkan kami menyimpan dan menampilkannya untuk layanan yang Anda pakai.
            </p>
            <p>
              Anda boleh melihat, mengunduh, dan mencetak halaman dari website ini untuk pemakaian pribadi dan
              nonkomersial, selama semua keterangan hak cipta dan kepemilikan tetap dicantumkan.
            </p>
            <p>Anda tidak boleh memakai nama, logo, atau merek kami tanpa persetujuan tertulis sebelumnya.</p>
          </>
        )
      },
      {
        heading: 'Pekerjaan Klien dan Portofolio',
        content: (
          <p>
            Kecuali disepakati lain secara tertulis, kami berhak menampilkan pekerjaan yang selesai untuk klien di
            portofolio dan materi pemasaran kami. Jika Anda tidak ingin proyek Anda ditampilkan, beri tahu kami secara
            tertulis sebelum proyek dimulai atau di dalam perjanjian layanan Anda. Ini tidak berlaku untuk undangan
            pernikahan: undangan Anda tidak pernah kami tampilkan tanpa bertanya dulu.
          </p>
        )
      },
      {
        heading: 'Penafian dan Batas Tanggung Jawab',
        content: (
          <>
            <p>
              Website ini dan isinya disediakan &quot;sebagaimana adanya&quot; tanpa jaminan apa pun, baik tersurat
              maupun tersirat, termasuk tetapi tidak terbatas pada kesesuaian untuk tujuan tertentu, keakuratan, atau
              tidak adanya pelanggaran hak pihak lain.
            </p>
            <p>
              Sejauh diizinkan oleh hukum yang berlaku, {companyName} tidak bertanggung jawab atas kerugian tidak
              langsung, insidental, khusus, atau konsekuensial yang timbul dari pemakaian atau ketidakmampuan memakai
              website ini, termasuk tetapi tidak terbatas pada hilangnya keuntungan, data, atau peluang bisnis.
            </p>
            <p>
              Total tanggung jawab kami atas klaim apa pun yang timbul dari atau terkait dengan website ini tidak
              melebihi jumlah yang Anda bayarkan kepada kami dalam tiga bulan sebelum klaim, atau Rp1.000.000 (satu juta
              rupiah), mana pun yang lebih besar.
            </p>
            <p>
              Batas ini tidak berlaku untuk kesengajaan, kelalaian berat, atau hal lain yang menurut hukum tidak boleh kami
              batasi. Jika Anda konsumen, semua hak Anda menurut hukum perlindungan konsumen tetap berlaku, termasuk ganti
              rugi dan pengembalian uang.
            </p>
          </>
        )
      },
      {
        heading: 'Tautan Pihak Ketiga',
        content: (
          <p>
            Website kami dapat memuat tautan ke website pihak ketiga. Tautan itu disediakan hanya untuk memudahkan Anda.
            Kami tidak mengendalikan isi website tersebut dan tidak bertanggung jawab atasnya maupun atas kerugian atau
            kerusakan yang timbul dari pemakaiannya. Risiko membuka tautan itu Anda tanggung sendiri.
          </p>
        )
      },
      {
        heading: 'Privasi',
        content: (
          <p>
            <Link href="/privacy-policy">Kebijakan Privasi</Link> kami menjelaskan data pribadi yang kami tangani dan
            alasannya. Memakai website tidak berarti Anda mengizinkan statistik atau pemasaran: untuk itu kami meminta izin
            tersendiri, dan jawaban Anda bisa <Link href="/cookie-policy">diubah</Link> kapan saja.
          </p>
        )
      },
      {
        heading: 'Hukum yang Berlaku dan Yurisdiksi',
        content: (
          <p>
            Ketentuan ini diatur oleh dan ditafsirkan menurut hukum Republik Indonesia. Sengketa yang timbul dari
            Ketentuan ini atau pemakaian website kami tunduk pada yurisdiksi eksklusif pengadilan di Indonesia. Konsumen
            juga boleh memakai jalan yang diberikan hukum perlindungan konsumen, seperti BPSK atau pengadilan di tempat
            tinggalnya.
          </p>
        )
      },
      {
        heading: 'Perubahan Ketentuan Ini',
        content: (
          <p>
            Kami dapat mengubah Ketentuan ini untuk masa mendatang dengan memperbarui halaman ini dan tanggal di bagian
            atasnya. Yang sudah Anda pesan tetap mengikuti Ketentuan yang berlaku saat Anda memesan. Jika perubahan penting
            bagi akun Anda, kami memberi tahu Anda lewat email atau WhatsApp sebelum berlaku, dan Anda bisa menghapus akun
            jika tidak setuju.
          </p>
        )
      },
      {
        heading: 'Hubungi Kami',
        content: (
          <>
            <p>Jika Anda punya pertanyaan tentang Ketentuan Layanan ini, hubungi kami:</p>
            <p>
              <strong>{companyName}</strong>
              <br />
              {address}
              <br />
              Email: <a href={`mailto:${email}`}>{email}</a>
            </p>
          </>
        )
      }
    ]
  }
});
