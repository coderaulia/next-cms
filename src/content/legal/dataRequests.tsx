import { CookieSettingsButton } from '@/components/CookieQuestion';
import { Link } from '@/i18n/navigation';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

const mail = (email: string, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** One button per request, so nobody has to know what to write. */
function Requests({ email, list, body }: { email: string; list: [label: string, subject: string][]; body: string }) {
  return (
    <p className="b-btns">
      {list.map(([label, subject]) => (
        <a key={label} className="b-btn b-btn--sm b-btn--line" href={mail(email, subject, body)}>{label}</a>
      ))}
    </p>
  );
}

export const dataRequestsCopy = defineCopy<LegalCopy>({
  en: {
    seo: { title: 'Your Data | Vanaila', description: 'See, correct or delete the personal data Vanaila has about you, or withdraw a permission.' },
    title: 'Your Data',
    subtitle: () => 'You decide what happens to your personal data. Some things you can do here right away. For the rest, one message is enough.',
    sections: ({ email }) => [
      {
        heading: 'What you can do yourself',
        content: (
          <>
            <ul>
              <li><strong>Stop statistics and marketing cookies.</strong> We then delete the visits we recorded for you</li>
              <li><strong>Delete your invitation account</strong> with all invitations, guest lists and photos, under <Link href="/my-invitations">My invitations</Link></li>
              <li><strong>Correct an invitation or a guest</strong> in the same place. Couples can also hide or delete guests’ photos there</li>
              <li><strong>Delete a photo you sent</strong> from a photobooth, on your own invitation page</li>
            </ul>
            <CookieSettingsButton />
          </>
        )
      },
      {
        heading: 'What you can ask us',
        content: (
          <>
            <p>These buttons open an email with the subject filled in. You can also send the same request on WhatsApp.</p>
            <Requests
              email={email}
              body={'My name:\nThe email address or phone number I used with you:\nWhat it is about:\n'}
              list={[
                ['See my data', 'Request: see my data'],
                ['Correct my data', 'Request: correct my data'],
                ['Delete my data', 'Request: delete my data'],
                ['Stop offers', 'Request: no more news and offers'],
                ['Restrict or object', 'Request: restrict or stop the use of my data'],
                ['Receive a copy', 'Request: a copy of my data in a file']
              ]}
            />
          </>
        )
      },
      {
        heading: 'How fast we act',
        content: (
          <ul>
            <li>Within 3 × 24 hours after your request we show or correct your data, or stop using it</li>
            <li>We delete data within 30 days at the latest and tell you when it is done</li>
            <li>It costs you nothing</li>
          </ul>
        )
      },
      {
        heading: 'How we check who you are',
        content: (
          <p>
            We answer only to the email address or phone number we already have for you, so nobody can ask for your data in
            your place. We never ask for your password or a photo of your identity card.
          </p>
        )
      },
      {
        heading: 'When we have to keep something',
        content: (
          <p>
            Tax law can require us to keep records of a payment, and we may keep what we need for an ongoing dispute. We then
            tell you what we keep and why, and delete the rest.
          </p>
        )
      },
      {
        heading: 'Guests of a wedding',
        content: (
          <p>
            The couple decides who is on the guest list and what it says about you. Ask them first to change or remove your
            name. You can also write to us: we pass it on to the couple and help to carry it out.
          </p>
        )
      },
      {
        heading: 'Not satisfied',
        content: (
          <p>
            Tell us, and we look at it again. You may also complain to the authority for personal data protection in your
            country. In Indonesia that is currently handled by the Ministry of Communication and Digital Affairs (Komdigi).
          </p>
        )
      }
    ]
  },
  id: {
    seo: { title: 'Data Anda | Vanaila', description: 'Lihat, perbaiki, atau hapus data pribadi Anda di Vanaila, atau tarik izin yang pernah Anda berikan.' },
    title: 'Data Anda',
    subtitle: () => 'Anda yang menentukan apa yang terjadi dengan data pribadi Anda. Sebagian bisa langsung Anda lakukan di sini. Untuk yang lain, satu pesan sudah cukup.',
    sections: ({ email }) => [
      {
        heading: 'Yang bisa Anda lakukan sendiri',
        content: (
          <>
            <ul>
              <li><strong>Menghentikan cookie statistik dan pemasaran.</strong> Catatan kunjungan Anda lalu kami hapus</li>
              <li><strong>Menghapus akun undangan</strong> beserta semua undangan, daftar tamu, dan foto, di <Link href="/my-invitations">Undangan saya</Link></li>
              <li><strong>Memperbaiki undangan atau data tamu</strong> di tempat yang sama. Mempelai juga bisa menyembunyikan atau menghapus foto tamu di sana</li>
              <li><strong>Menghapus foto yang Anda kirim</strong> dari photobooth, di halaman undangan Anda sendiri</li>
            </ul>
            <CookieSettingsButton />
          </>
        )
      },
      {
        heading: 'Yang bisa Anda minta kepada kami',
        content: (
          <>
            <p>Tombol ini membuka email dengan judul yang sudah terisi. Permintaan yang sama bisa dikirim lewat WhatsApp.</p>
            <Requests
              email={email}
              body={'Nama saya:\nAlamat email atau nomor telepon yang saya pakai:\nTentang apa:\n'}
              list={[
                ['Lihat data saya', 'Permintaan: melihat data saya'],
                ['Perbaiki data saya', 'Permintaan: memperbaiki data saya'],
                ['Hapus data saya', 'Permintaan: menghapus data saya'],
                ['Berhenti menerima penawaran', 'Permintaan: berhenti menerima kabar dan penawaran'],
                ['Batasi atau tolak pemakaian', 'Permintaan: membatasi atau menghentikan pemakaian data saya'],
                ['Terima salinan', 'Permintaan: salinan data saya dalam bentuk file']
              ]}
            />
          </>
        )
      },
      {
        heading: 'Seberapa cepat kami bertindak',
        content: (
          <ul>
            <li>Paling lambat 3 × 24 jam setelah permintaan Anda, data Anda kami tunjukkan, perbaiki, atau berhenti kami pakai</li>
            <li>Penghapusan selesai paling lambat 30 hari, dan kami memberi tahu Anda setelahnya</li>
            <li>Tidak ada biaya</li>
          </ul>
        )
      },
      {
        heading: 'Cara kami memastikan ini Anda',
        content: (
          <p>
            Kami hanya menjawab ke alamat email atau nomor telepon Anda yang sudah ada pada kami, sehingga orang lain tidak
            bisa meminta data Anda. Kami tidak pernah meminta kata sandi atau foto KTP Anda.
          </p>
        )
      },
      {
        heading: 'Jika ada yang harus kami simpan',
        content: (
          <p>
            Aturan pajak dapat mewajibkan kami menyimpan catatan pembayaran, dan kami boleh menyimpan yang diperlukan untuk
            sengketa yang sedang berjalan. Kami akan memberi tahu apa yang disimpan dan alasannya, lalu menghapus sisanya.
          </p>
        )
      },
      {
        heading: 'Tamu undangan',
        content: (
          <p>
            Kedua mempelai menentukan siapa yang ada di daftar tamu dan apa yang tertulis tentang Anda. Mintalah lebih dulu
            kepada mereka untuk mengubah atau menghapus nama Anda. Anda juga bisa menulis kepada kami: kami teruskan kepada
            mempelai dan bantu melaksanakannya.
          </p>
        )
      },
      {
        heading: 'Jika belum puas',
        content: (
          <p>
            Beri tahu kami, dan kami periksa lagi. Anda juga boleh mengadu ke lembaga pelindungan data pribadi di negara
            Anda. Di Indonesia, saat ini hal itu ditangani Kementerian Komunikasi dan Digital (Komdigi).
          </p>
        )
      }
    ]
  }
});
