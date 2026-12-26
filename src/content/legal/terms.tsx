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
            By accessing or using the Vanaila Digital website (vanaila.com) or submitting a
            project enquiry, you agree to be bound by these Terms of Service and our{' '}
            <Link href="/privacy-policy">
              Privacy Policy
            </Link>
            . If you do not agree, please do not use this website. These Terms constitute a legally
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
              All pricing, timelines, and deliverables discussed during consultation are
              indicative only and subject to a formal written agreement.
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
              intellectual property laws.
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
            in your service agreement.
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
            Your use of this website is also governed by our{' '}
            <Link href="/privacy-policy">
              Privacy Policy
            </Link>
            , which is incorporated into these Terms by reference. Please review it carefully. By
            using our website, you consent to the practices described in our Privacy Policy.
          </p>
        )
      },
      {
        heading: 'Governing Law and Jurisdiction',
        content: (
          <p>
            These Terms are governed by and construed in accordance with the laws of the Republic
            of Indonesia. Any disputes arising from these Terms or your use of our website shall
            be subject to the exclusive jurisdiction of the courts of Indonesia, without
            prejudice to any mandatory local consumer protection provisions that may apply in
            your jurisdiction.
          </p>
        )
      },
      {
        heading: 'Changes to These Terms',
        content: (
          <p>
            We may revise these Terms at any time by updating this page. The effective date will
            be updated at the top of the page. Your continued use of our website following any
            changes constitutes your acceptance of the revised Terms. We encourage you to review
            this page periodically.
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
            Dengan membuka atau memakai website Vanaila Digital (vanaila.com) atau mengirim permintaan proyek, Anda setuju
            terikat pada Ketentuan Layanan ini dan <Link href="/privacy-policy">Kebijakan Privasi</Link> kami. Jika Anda
            tidak setuju, mohon jangan memakai website ini. Ketentuan ini merupakan perjanjian yang mengikat secara hukum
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
              Semua harga, jadwal, dan hasil kerja yang dibahas saat konsultasi hanya perkiraan dan bergantung pada
              perjanjian tertulis yang resmi.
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
              kekayaan intelektual Indonesia dan internasional.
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
            tertulis sebelum proyek dimulai atau di dalam perjanjian layanan Anda.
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
            Pemakaian website ini juga diatur oleh <Link href="/privacy-policy">Kebijakan Privasi</Link> kami, yang
            menjadi bagian dari Ketentuan ini. Mohon baca dengan saksama. Dengan memakai website kami, Anda menyetujui
            praktik yang dijelaskan dalam Kebijakan Privasi.
          </p>
        )
      },
      {
        heading: 'Hukum yang Berlaku dan Yurisdiksi',
        content: (
          <p>
            Ketentuan ini diatur oleh dan ditafsirkan menurut hukum Republik Indonesia. Sengketa yang timbul dari
            Ketentuan ini atau pemakaian website kami tunduk pada yurisdiksi eksklusif pengadilan di Indonesia, tanpa
            mengurangi ketentuan perlindungan konsumen yang wajib berlaku di wilayah hukum Anda.
          </p>
        )
      },
      {
        heading: 'Perubahan Ketentuan Ini',
        content: (
          <p>
            Kami dapat mengubah Ketentuan ini kapan saja dengan memperbarui halaman ini. Tanggal berlaku di bagian atas
            halaman akan ikut diperbarui. Jika Anda tetap memakai website kami setelah ada perubahan, Anda dianggap
            menyetujui Ketentuan yang baru. Kami menyarankan Anda memeriksa halaman ini secara berkala.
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
