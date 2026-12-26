import type { InvitationDesign } from '@/config/invitation-designs';
import { greetings } from '@/content/invitationEditor';

import type { Guest } from './page';
import { renderInvitation } from './render';
import { html } from './respond';
import type { Wish } from './store';
import { emptyInvitation, type InvitationData, type InvitationEvent } from './types';

const guestOf = (name: string): Guest => ({ key: 'contoh', name, seats: 4, groupName: 'Keluarga', reply: null, coming: 0, wish: '', arrivedAt: null });

/** The dates stay half a year ahead, on a Saturday. */
function nextSaturday() {
  const day = new Date(Date.now() + 180 * 86_400_000);
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7));
  return day.toISOString().slice(0, 10);
}

/** The examples under /inv/contoh. All couples and places are made up. */
function example(design: InvitationDesign): { data: InvitationData; guest: string; wish: Wish } {
  const date = nextSaturday();
  const at = (title: string, from: string, to: string, place: string, address: string): InvitationEvent => ({ title, from, to, place, address, date, zone: 'WIB', map: '' });

  if (design === 'truntum') {
    return {
      guest: 'Keluarga Bapak Hendra',
      wish: { name: 'Bulik Sri', text: 'Semoga selalu rukun, Ayu dan Raka.' },
      data: {
        ...emptyInvitation, design,
        bride: { short: 'Ayu', full: 'Ayuningtyas Prameswari, S.Pd.', parents: 'Putri dari Bapak Wiryo & Ibu Lestari', photo: '' },
        groom: { short: 'Raka', full: 'Raka Danurwendra, S.Kom.', parents: 'Putra dari Bapak Broto & Ibu Sekar', photo: '' },
        city: 'Yogyakarta',
        welcome: 'Dengan restu kedua orang tua, kami mengundang {tamu} ke pernikahan kami.',
        events: [at('Akad Nikah', '09:00', '10:30', 'Ndalem Contoh', 'Jl. Contoh No. 8, Yogyakarta'), at('Resepsi', '12:00', '15:00', 'Ndalem Contoh', 'Jl. Contoh No. 8, Yogyakarta')],
        stories: [
          { year: '2018', title: '', text: 'Satu kelompok KKN, satu motor pinjaman.', photo: '' },
          { year: '2022', title: '', text: 'Dua kota, telepon setiap malam.', photo: '' },
          { year: '2026', title: '', text: 'Raka datang bersama orang tuanya.', photo: '' }
        ],
        dressText: 'Kami akan senang bila Anda mengenakan batik atau warna berikut.',
        dressColors: [{ name: 'Nila', color: '#26345f' }, { name: 'Sogan', color: '#6b4a2f' }, { name: 'Gading', color: '#ece7da' }],
        gifts: [{ bank: 'Bank Contoh', number: '0000 0000 00', name: 'Ayuningtyas Prameswari' }]
      }
    };
  }
  if (design === 'temu') {
    return {
      guest: 'Rania & Keluarga',
      wish: { name: 'Dimas', text: 'Akhirnya! Sampai ketemu di Bandung.' },
      data: {
        ...emptyInvitation, design, ...greetings.christian,
        bride: { short: 'Nadia', full: 'Nadia Christabel', parents: 'Putri pertama Bapak Yohan & Ibu Merry', photo: '' },
        groom: { short: 'Evan', full: 'Evander Tirtana', parents: 'Putra kedua Bapak Daniel & Ibu Grace', photo: '' },
        city: 'Bandung',
        welcome: '{tamu}, kami menikah. Datang, ya. Rasanya kurang lengkap tanpa kalian.',
        events: [at('Pemberkatan', '10:00', '11:30', 'Gereja Contoh', 'Jl. Contoh No. 5, Bandung'), at('Makan malam', '18:00', '21:00', 'Rumah Contoh', 'Jl. Contoh No. 21, Bandung')],
        stories: [
          { year: '2020', title: '', text: 'Satu kantor, beda lantai. Cuma kenal lewat email.', photo: '' },
          { year: '2022', title: '', text: 'Makan siang pertama. Dua jam, padahal istirahatnya satu.', photo: '' },
          { year: '2026', title: '', text: 'Evan bertanya di parkiran. Nadia bilang iya sebelum selesai.', photo: '' }
        ],
        questions: [{ question: 'Siapa yang lebih sering telat?', answer: 'Evan' }, { question: 'Siapa yang masak?', answer: 'Aplikasi' }],
        giftText: 'Kehadiran kalian sudah cukup. Kalau tetap ingin memberi:',
        gifts: [{ bank: 'Bank Contoh', number: '0000 0000 00', name: 'Nadia Christabel' }],
        thanks: 'Sampai ketemu di Bandung.'
      }
    };
  }
  const events = [at('Akad Nikah', '08:00', '10:00', 'Pendopo Melati', 'Jl. Contoh No. 12, Bogor'), at('Resepsi', '11:00', '14:00', 'Pendopo Melati', 'Jl. Contoh No. 12, Bogor')];
  const laras: InvitationData = {
    ...emptyInvitation, design, events, city: 'Bogor',
    bride: { short: 'Laras', full: 'Larasati Wening, S.Ds.', parents: 'Putri dari Bapak Surya & Ibu Ratna', photo: '' },
    groom: { short: 'Bima', full: 'Bima Adhyasta, S.T.', parents: 'Putra dari Bapak Hendra & Ibu Dewi', photo: '' },
    stories: [
      { year: '2019', title: 'Bertemu', text: 'Duduk bersebelahan di kereta pagi menuju Jakarta.', photo: '' },
      { year: '2023', title: 'Bersama', text: 'Dari teman seperjalanan menjadi teman hidup sehari-hari.', photo: '' },
      { year: '2026', title: 'Lamaran', text: 'Di teras rumah, disaksikan kedua keluarga.', photo: '' }
    ],
    gifts: [{ bank: 'Bank Contoh', number: '0000 0000 00', name: 'Larasati Wening' }],
    notes: [{ title: 'Parkir', text: 'Tersedia di halaman pendopo, masuk dari gerbang timur.' }]
  };
  return {
    guest: 'Bapak Hendra & Keluarga',
    wish: { name: 'Sinta Maharani', text: 'Selamat menempuh hidup baru, Laras dan Bima.' },
    data:
      design === 'melati'
        ? laras
        : {
            ...laras,
            questions: [{ question: 'Siapa yang jatuh cinta duluan?', answer: 'Bima' }, { question: 'Siapa yang paling sering telat?', answer: 'Laras' }],
            dressText: 'Kami akan senang bila Anda mengenakan warna berikut.',
            dressColors: [{ name: 'Burgundy', color: '#6b1626' }, { name: 'Gading', color: '#efe6d6' }, { name: 'Emas', color: '#b99354' }]
          }
  };
}

export function exampleResponse(design: InvitationDesign) {
  const { data, guest, wish } = example(design);
  return html(renderInvitation({ data, plan: 'signature' }, guestOf(guest), [wish], 'closed'));
}
