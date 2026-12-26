import { emptyInvitation, type InvitationData } from './types';

/** The example at /inv/contoh. The couple is made up. The dates stay half a year ahead, on a Saturday. */
export function exampleInvitation(): InvitationData {
  const day = new Date(Date.now() + 180 * 86_400_000);
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7));
  const date = day.toISOString().slice(0, 10);
  const place = { place: 'Pendopo Melati', address: 'Jl. Contoh No. 12, Bogor', map: '', zone: 'WIB' as const, date };
  return {
    ...emptyInvitation,
    bride: { short: 'Laras', full: 'Larasati Wening, S.Ds.', parents: 'Putri dari Bapak Surya & Ibu Ratna', photo: '' },
    groom: { short: 'Bima', full: 'Bima Adhyasta, S.T.', parents: 'Putra dari Bapak Hendra & Ibu Dewi', photo: '' },
    city: 'Bogor',
    events: [
      { title: 'Akad Nikah', from: '08:00', to: '10:00', ...place },
      { title: 'Resepsi', from: '11:00', to: '14:00', ...place }
    ],
    stories: [
      { year: '2019', title: 'Bertemu', text: 'Duduk bersebelahan di kereta pagi menuju Jakarta.', photo: '' },
      { year: '2023', title: 'Bersama', text: 'Dari teman seperjalanan menjadi teman hidup sehari-hari.', photo: '' },
      { year: '2026', title: 'Lamaran', text: 'Di teras rumah, disaksikan kedua keluarga.', photo: '' }
    ],
    questions: [
      { question: 'Siapa yang jatuh cinta duluan?', answer: 'Bima' },
      { question: 'Siapa yang paling sering telat?', answer: 'Laras' }
    ],
    dressText: 'Kami akan senang bila Anda mengenakan warna berikut.',
    dressColors: [{ name: 'Burgundy', color: '#6b1626' }, { name: 'Gading', color: '#efe6d6' }, { name: 'Emas', color: '#b99354' }],
    gifts: [{ bank: 'Bank Contoh', number: '0000 0000 00', name: 'Larasati Wening' }],
    notes: [{ title: 'Parkir', text: 'Tersedia di halaman pendopo, masuk dari gerbang timur.' }]
  };
}
