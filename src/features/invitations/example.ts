import type { ExampleMessages } from '@/components/pages/GuestTour';
import { designExample, invitationDesigns, type InvitationDesign } from '@/config/invitation-designs';
import { fontSetIds, type FontSetId } from '@/config/invitation-options';
import { fillMessage, greetings, messageFor, readyTexts } from '@/content/invitationEditor';
import { wordsFor } from '@/content/invitationPage';
import { env } from '@/services/env';

import { longDate, type Guest } from './page';
import { renderInvitation } from './render';
import { html } from './respond';
import type { Wish } from './store';
import { emptyInvitation, withNewChoices, type InvitationData, type InvitationEvent } from './types';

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
        ...emptyInvitation, design, ...greetings.id.christian,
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
            dressColors: design === 'mawar'
              ? [{ name: 'Mawar', color: '#a57d80' }, { name: 'Zaitun', color: '#72715f' }, { name: 'Gading', color: '#efe6d6' }]
              : [{ name: 'Burgundy', color: '#6b1626' }, { name: 'Gading', color: '#efe6d6' }, { name: 'Emas', color: '#b99354' }]
          }
  };
}

/** The English of everything in the examples; what is not here (names, addresses) stays the same. */
const english: Record<string, string> = {
  [greetings.id.islamic.welcome]: greetings.en.islamic.welcome, [greetings.id.islamic.verse]: greetings.en.islamic.verse,
  [greetings.id.christian.welcome]: greetings.en.christian.welcome, [greetings.id.christian.verse]: greetings.en.christian.verse,
  [greetings.id.christian.verseSource]: greetings.en.christian.verseSource,
  [readyTexts.id.giftText]: readyTexts.en.giftText, [readyTexts.id.thanks]: readyTexts.en.thanks,
  Keluarga: 'Family', Resepsi: 'Reception', Pemberkatan: 'Holy Matrimony', 'Makan malam': 'Dinner',
  'Keluarga Bapak Hendra': 'Mr Hendra & Family', 'Bapak Hendra & Keluarga': 'Mr Hendra & Family', 'Rania & Keluarga': 'Rania & Family',
  'Putri dari Bapak Wiryo & Ibu Lestari': 'Daughter of Mr Wiryo & Mrs Lestari', 'Putra dari Bapak Broto & Ibu Sekar': 'Son of Mr Broto & Mrs Sekar',
  'Putri pertama Bapak Yohan & Ibu Merry': 'First daughter of Mr Yohan & Mrs Merry', 'Putra kedua Bapak Daniel & Ibu Grace': 'Second son of Mr Daniel & Mrs Grace',
  'Putri dari Bapak Surya & Ibu Ratna': 'Daughter of Mr Surya & Mrs Ratna', 'Putra dari Bapak Hendra & Ibu Dewi': 'Son of Mr Hendra & Mrs Dewi',
  'Dengan restu kedua orang tua, kami mengundang {tamu} ke pernikahan kami.': 'With the blessing of our parents, we invite {tamu} to our wedding.',
  '{tamu}, kami menikah. Datang, ya. Rasanya kurang lengkap tanpa kalian.': '{tamu}, we are getting married. Please come. It would not be the same without you.',
  'Satu kelompok KKN, satu motor pinjaman.': 'One student project, one borrowed motorbike.', 'Dua kota, telepon setiap malam.': 'Two cities, a phone call every night.',
  'Raka datang bersama orang tuanya.': 'Raka came with his parents.',
  'Satu kantor, beda lantai. Cuma kenal lewat email.': 'One office, two floors. We only knew each other by email.',
  'Makan siang pertama. Dua jam, padahal istirahatnya satu.': 'The first lunch. Two hours, though the break was one.',
  'Evan bertanya di parkiran. Nadia bilang iya sebelum selesai.': 'Evan asked in the car park. Nadia said yes before the end.',
  Bertemu: 'We met', Bersama: 'Together', Lamaran: 'The proposal',
  'Duduk bersebelahan di kereta pagi menuju Jakarta.': 'Side by side on the morning train to Jakarta.',
  'Dari teman seperjalanan menjadi teman hidup sehari-hari.': 'From fellow travellers to everyday companions.',
  'Di teras rumah, disaksikan kedua keluarga.': 'On the porch at home, with both families there.',
  'Siapa yang lebih sering telat?': 'Who is late more often?', 'Siapa yang paling sering telat?': 'Who is late more often?', 'Siapa yang masak?': 'Who cooks?', Aplikasi: 'An app',
  'Siapa yang jatuh cinta duluan?': 'Who fell in love first?',
  'Kami akan senang bila Anda mengenakan batik atau warna berikut.': 'We would love to see you in batik or one of these colours.',
  'Kami akan senang bila Anda mengenakan warna berikut.': 'We would love to see you in one of these colours.',
  Mawar: 'Dusty rose', Zaitun: 'Olive', Nila: 'Indigo', Sogan: 'Sogan brown', Gading: 'Ivory', Emas: 'Gold',
  'Kehadiran kalian sudah cukup. Kalau tetap ingin memberi:': 'Having you there is enough. If you still want to give something:',
  'Sampai ketemu di Bandung.': 'See you in Bandung.', Parkir: 'Parking', 'Tersedia di halaman pendopo, masuk dari gerbang timur.': 'In the yard of the pendopo, use the east gate.',
  'Semoga selalu rukun, Ayu dan Raka.': 'Wishing you a lifetime of harmony, Ayu and Raka.', 'Akhirnya! Sampai ketemu di Bandung.': 'Finally! See you in Bandung.',
  'Selamat menempuh hidup baru, Laras dan Bima.': 'Congratulations on your new life together, Laras and Bima.'
};
const translate = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value), (_key, item) => (typeof item === 'string' && Object.hasOwn(english, item) ? english[item] : item)) as T;

const exampleIn = (design: InvitationDesign, language: 'en' | 'id') => (language === 'en' ? translate(example(design)) : example(design));

/** What the guest of each example gets on WhatsApp, for the page that sells the invitations. */
export function exampleMessages(locale: string) {
  const language = locale === 'en' ? 'en' : 'id';
  const w = wordsFor(language);
  return Object.fromEntries(invitationDesigns.map(({ id }) => {
    const made = exampleIn(id, language);
    const data = { ...withNewChoices(made.data), language } as const;
    return [id, {
      text: fillMessage(messageFor(data), data, made.guest, new URL(designExample(id), env.siteUrl).href),
      title: `${w.wedding} ${data.bride.short} & ${data.groom.short}`,
      about: `${w.forGuest} ${made.guest}. ${longDate(data.events[0].date, language)}, ${data.city}.`,
      picture: `/invitations/${id}/share.jpg`
    }];
  })) as ExampleMessages;
}

/** `?lang=en` shows the example in English and `?font=romantis` in another font set. */
export function exampleResponse(design: InvitationDesign, request: Request) {
  const query = new URL(request.url).searchParams;
  const language = query.get('lang') === 'en' ? 'en' : 'id';
  const { data, guest, wish } = exampleIn(design, language);
  const fonts = fontSetIds.find((id) => id === query.get('font')) ?? ('own' satisfies FontSetId);
  return html(renderInvitation({ data: { ...withNewChoices(data), language, fonts }, plan: 'signature' }, language === 'en' ? translate(guestOf(guest)) : guestOf(guest), [wish], 'closed'));
}
