import { CookieSettingsButton } from '@/components/CookieQuestion';
import { LegalRows } from '@/components/pages/LegalPageLayout';
import { Link } from '@/i18n/navigation';
import { defineCopy } from '@/i18n/pageCopy';

import type { LegalCopy } from './types';

export const cookiePolicyCopy = defineCopy<LegalCopy>({
  en: {
    seo: { title: 'Cookie Policy | Vanaila', description: 'Which cookies vanaila.com uses, what each one is for, and how to change your choice at any time.' },
    title: 'Cookie Policy',
    subtitle: () => 'Cookies are small pieces of text a website keeps in your browser. This page lists every one we use, and lets you change your choice.',
    sections: ({ google, meta }) => [
      {
        heading: 'Your choice',
        content: (
          <>
            <p>
              Necessary cookies are always on, because the website cannot work without them. Everything else starts only
              after you say yes. If you say no or do not answer, we record nothing about your visit in our statistics.
            </p>
            <CookieSettingsButton />
            <p>
              You can change your answer whenever you like, with this button or with “Cookie settings” at the bottom of
              every page. If you withdraw your permission for statistics, we delete the visits we had recorded for you. We
              ask again after 12 months, or sooner when we want to use data for something new.
            </p>
            <p>
              Does your browser send the Global Privacy Control signal? Then we treat that as a no and do not show the
              question.
            </p>
          </>
        )
      },
      {
        heading: 'Necessary',
        content: (
          <LegalRows
            label="Necessary cookies"
            wide
            rows={[
              ['Name', 'What it is for', 'Kept for'],
              ['vanaila_consent', 'Remembers your cookie choice. If you allow something, it also holds a random visitor number', '12 months'],
              ['cms_csrf_token', 'Protects forms against messages sent in your name by other websites', 'Until you close the browser'],
              ['NEXT_LOCALE', 'Remembers whether you read English or Indonesian', 'Until you close the browser'],
              ['vanaila_customer', 'Keeps you logged in to your invitations. Only after you log in', '30 days'],
              ['cms_admin_session', 'Login of our own team', '7 days'],
              ['vanaila_team', 'Set only for our own team after logging in, so that our visits stay out of the statistics', '400 days'],
              ['Browser storage', 'The names and date you typed on the invitation page, your own WhatsApp text for guests, and technical notes to repair a page that failed to load', 'Until used, or until you clear it']
            ]}
          />
        )
      },
      {
        heading: 'Statistics',
        content: (
          <>
            <p>Only with your permission. These tell us which pages help people and where they get stuck.</p>
            <LegalRows
              label="Statistics cookies"
              wide
              rows={[
                ['Name', 'What it is for', 'Kept for'],
                ['Visitor number in vanaila_consent', 'Shows that several page views belong to the same browser', '12 months'],
                ['cms.analytics.* (browser storage)', 'Groups the pages of one visit and prevents double counting', 'Until you close the tab'],
                ...(google ? [['_ga, _ga_*', 'Google Analytics: tells visitors apart', 'Up to 2 years, set by Google']] : [])
              ]}
            />
            <p>What we record with them is on the <Link href="/data-collection">Data Collection</Link> page.</p>
          </>
        )
      },
      {
        heading: 'Marketing',
        content: (
          <>
            <p>
              Only with your permission. If you also allow statistics, we can see which ad or link brought you here, and
              we keep that with your message or account when you later write to us or register. We use it to decide where
              to advertise.
            </p>
            {google || meta ? (
              <LegalRows
                label="Marketing cookies"
                wide
                rows={[
                  ['Name', 'What it is for', 'Kept for'],
                  ...(google
                    ? [
                        ['_gcl_*', 'Google Ads: shows whether a click on our ad led to a WhatsApp chat or a form', 'Up to 90 days, set by Google'],
                        ['Cookies on Google’s own addresses', 'Lets Google show our ads to people who visited us', 'Set by Google']
                      ]
                    : []),
                  ...(meta
                    ? [
                        ['_fbp, _fbc', 'Meta Pixel: shows whether our ad on Facebook or Instagram led to a WhatsApp chat, a form or an account', 'Up to 90 days, set by Meta'],
                        ['Cookies on Meta’s own addresses', 'Lets Meta recognise its users and show our ads to people who visited us', 'Set by Meta']
                      ]
                    : [])
                ]}
              />
            ) : (
              <p>At the moment this places no extra cookies, and no advertising company receives data from this website.</p>
            )}
          </>
        )
      },
      {
        heading: 'Other places',
        content: (
          <p>
            Sample designs and small client sites that we host may load letters from Google Fonts, and links to WhatsApp,
            Instagram, YouTube or Google Maps open websites with their own rules. A guest&apos;s wedding invitation uses no
            statistics or marketing cookies.
          </p>
        )
      },
      {
        heading: 'Clearing cookies yourself',
        content: (
          <p>
            You can also delete or block cookies in the settings of your browser. If you block the necessary ones, logging
            in and sending forms no longer works.
          </p>
        )
      }
    ]
  },
  id: {
    seo: { title: 'Kebijakan Cookie | Vanaila', description: 'Cookie yang dipakai vanaila.com, kegunaannya masing-masing, dan cara mengubah pilihan Anda kapan saja.' },
    title: 'Kebijakan Cookie',
    subtitle: () => 'Cookie adalah teks kecil yang disimpan website di browser Anda. Halaman ini memuat semua cookie yang kami pakai, dan tempat mengubah pilihan Anda.',
    sections: ({ google, meta }) => [
      {
        heading: 'Pilihan Anda',
        content: (
          <>
            <p>
              Cookie yang perlu selalu aktif, karena website tidak bisa berjalan tanpanya. Yang lain baru dimulai setelah
              Anda menyetujuinya. Jika Anda menolak atau tidak menjawab, kunjungan Anda tidak kami catat dalam statistik.
            </p>
            <CookieSettingsButton />
            <p>
              Jawaban Anda bisa diubah kapan saja, lewat tombol ini atau “Pengaturan cookie” di bagian bawah setiap
              halaman. Jika Anda menarik izin statistik, catatan kunjungan Anda kami hapus. Kami bertanya lagi setelah 12
              bulan, atau lebih cepat jika data akan dipakai untuk hal baru.
            </p>
            <p>
              Apakah browser Anda mengirim sinyal Global Privacy Control? Kami menganggapnya sebagai penolakan dan tidak
              menampilkan pertanyaan ini.
            </p>
          </>
        )
      },
      {
        heading: 'Perlu',
        content: (
          <LegalRows
            label="Cookie yang perlu"
            wide
            rows={[
              ['Nama', 'Kegunaan', 'Disimpan selama'],
              ['vanaila_consent', 'Mengingat pilihan cookie Anda. Jika Anda mengizinkan sesuatu, cookie ini juga memuat nomor pengunjung acak', '12 bulan'],
              ['cms_csrf_token', 'Melindungi formulir dari kiriman atas nama Anda oleh website lain', 'Sampai browser ditutup'],
              ['NEXT_LOCALE', 'Mengingat apakah Anda membaca bahasa Inggris atau Indonesia', 'Sampai browser ditutup'],
              ['vanaila_customer', 'Menjaga Anda tetap masuk ke undangan Anda. Hanya setelah Anda masuk', '30 hari'],
              ['cms_admin_session', 'Login tim kami sendiri', '7 hari'],
              ['vanaila_team', 'Hanya untuk tim kami sendiri setelah login, agar kunjungan kami tidak ikut dihitung', '400 hari'],
              ['Penyimpanan browser', 'Nama dan tanggal yang Anda ketik di halaman undangan, teks WhatsApp Anda untuk tamu, dan catatan teknis untuk memperbaiki halaman yang gagal dimuat', 'Sampai dipakai atau Anda hapus']
            ]}
          />
        )
      },
      {
        heading: 'Statistik',
        content: (
          <>
            <p>Hanya dengan izin Anda. Dari sini kami tahu halaman mana yang membantu dan di mana pengunjung berhenti.</p>
            <LegalRows
              label="Cookie statistik"
              wide
              rows={[
                ['Nama', 'Kegunaan', 'Disimpan selama'],
                ['Nomor pengunjung di vanaila_consent', 'Menunjukkan bahwa beberapa halaman dibuka dari browser yang sama', '12 bulan'],
                ['cms.analytics.* (penyimpanan browser)', 'Mengelompokkan halaman dalam satu kunjungan dan mencegah hitungan ganda', 'Sampai tab ditutup'],
                ...(google ? [['_ga, _ga_*', 'Google Analytics: membedakan pengunjung', 'Paling lama 2 tahun, diatur Google']] : [])
              ]}
            />
            <p>Yang kami catat dengannya ada di halaman <Link href="/data-collection">Pengumpulan Data</Link>.</p>
          </>
        )
      },
      {
        heading: 'Pemasaran',
        content: (
          <>
            <p>
              Hanya dengan izin Anda. Jika Anda juga mengizinkan statistik, kami bisa melihat iklan atau tautan yang membawa
              Anda ke sini, dan menyimpannya bersama pesan atau akun Anda ketika Anda kemudian menulis kepada kami atau
              mendaftar. Kami memakainya untuk memutuskan di mana kami beriklan.
            </p>
            {google || meta ? (
              <LegalRows
                label="Cookie pemasaran"
                wide
                rows={[
                  ['Nama', 'Kegunaan', 'Disimpan selama'],
                  ...(google
                    ? [
                        ['_gcl_*', 'Google Ads: menunjukkan apakah klik pada iklan kami menghasilkan chat WhatsApp atau formulir', 'Paling lama 90 hari, diatur Google'],
                        ['Cookie di alamat milik Google', 'Memungkinkan Google menampilkan iklan kami kepada orang yang pernah berkunjung', 'Diatur Google']
                      ]
                    : []),
                  ...(meta
                    ? [
                        ['_fbp, _fbc', 'Meta Pixel: menunjukkan apakah iklan kami di Facebook atau Instagram menghasilkan chat WhatsApp, formulir, atau akun', 'Paling lama 90 hari, diatur Meta'],
                        ['Cookie di alamat milik Meta', 'Memungkinkan Meta mengenali penggunanya dan menampilkan iklan kami kepada orang yang pernah berkunjung', 'Diatur Meta']
                      ]
                    : [])
                ]}
              />
            ) : (
              <p>Saat ini tidak ada cookie tambahan untuk ini, dan tidak ada perusahaan iklan yang menerima data dari website ini.</p>
            )}
          </>
        )
      },
      {
        heading: 'Tempat lain',
        content: (
          <p>
            Contoh desain dan situs kecil klien yang kami hosting dapat memuat huruf dari Google Fonts, dan tautan ke
            WhatsApp, Instagram, YouTube, atau Google Maps membuka website dengan aturannya sendiri. Undangan pernikahan yang
            dibuka tamu tidak memakai cookie statistik atau pemasaran.
          </p>
        )
      },
      {
        heading: 'Menghapus cookie sendiri',
        content: (
          <p>
            Anda juga bisa menghapus atau memblokir cookie lewat pengaturan browser. Jika cookie yang perlu diblokir, login
            dan formulir tidak berfungsi lagi.
          </p>
        )
      }
    ]
  }
});
