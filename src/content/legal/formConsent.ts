import { defineCopy } from '@/i18n/pageCopy';

/** What people read next to a form that asks for their details. */
export const formConsentCopy = defineCopy({
  en: {
    contact: 'We use your details to answer you. How we handle them is in our',
    policy: 'privacy policy',
    offers: 'You may also send me news and offers by email or WhatsApp. I can stop this at any time.',
    agree: ['I have read and accept the', 'terms', 'and the', 'privacy policy', '. I am at least 18 years old.'],
    agreeFirst: 'Tick the box to accept the terms and the privacy policy.'
  },
  id: {
    contact: 'Data Anda kami pakai untuk membalas pesan Anda. Cara kami menanganinya ada di',
    policy: 'kebijakan privasi',
    offers: 'Anda juga boleh mengirimi saya kabar dan penawaran lewat email atau WhatsApp. Saya bisa berhenti kapan saja.',
    agree: ['Saya sudah membaca dan menyetujui', 'ketentuan', 'dan', 'kebijakan privasi', '. Usia saya minimal 18 tahun.'],
    agreeFirst: 'Centang kotak untuk menyetujui ketentuan dan kebijakan privasi.'
  }
});
