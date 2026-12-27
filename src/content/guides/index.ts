import files from '@/config/guide-files.json';
import type { ServiceDetailPageId } from '@/config/site-profile';
import { defineCopy } from '@/i18n/pageCopy';

import { safeAi } from './safeAi';
import { spreadsheetToTool } from './spreadsheetToTool';
import type { Guide } from './types';
import { websiteOrShop } from './websiteOrShop';

/** Our guides (whitepapers), at /guides. After a change run: npx tsx scripts/make-guide-pdfs.tsx */
export const guides: Guide[] = [websiteOrShop, spreadsheetToTool, safeAi];
export const guideFor = (slug: string) => guides.find((guide) => guide.slug === slug);
export const guideForService = (id: ServiceDetailPageId) => guides.find(({ services }) => services.includes(id));

type File = { hash: string; pages: number; kb: number };
const made = files as Record<string, Record<string, File>>;

/** The PDF and the picture of its cover. The hash gives a new version a new address. */
export function guideFiles(slug: string, locale: string) {
  const language = locale === 'id' ? 'id' : 'en';
  const { hash, pages, kb } = made[slug][language];
  const path = `/downloads/vanaila-${slug}-${language}`;
  return { pdf: `${path}.pdf?v=${hash}`, cover: `${path}.jpg?v=${hash}`, pages, kb };
}

export const guidesCopy = defineCopy({
  en: {
    seo: {
      title: 'Free Guides for Small Businesses | Vanaila',
      description: 'Practical guides with checklists: choose a website or an online shop, replace a spreadsheet, and use AI safely. Free PDFs, no email needed.'
    },
    name: 'Guides',
    title: 'Decide well before you spend.',
    lead: 'Practical guides with checklists you can print. Read them here or download the PDF. We don’t ask for your email.',
    read: 'Read the guide',
    download: 'Download the PDF',
    size: (pages: number, kb: number) => `${pages} pages, ${kb} KB. Free, no email needed.`,
    breadcrumb: 'Breadcrumb',
    contents: 'In this guide',
    updated: 'Updated',
    others: 'More guides',
    all: 'All guides',
    band: { title: 'Want the whole picture?', text: 'Our guides go one step further, with checklists for you and your team.' },
    closing: { title: 'Rather talk it through?', cta: 'Ask on WhatsApp', message: 'Hi Vanaila, I read your guides and have a question: ', note: 'A founder replies within 24 business hours.' },
    pdf: {
      free: 'You may share this guide freely, as long as you do not change it.',
      latest: 'The newest version is always at',
      contact: 'Write to us',
      reply: 'A founder replies within 24 business hours.'
    }
  },
  id: {
    seo: {
      title: 'Panduan Gratis untuk UMKM dan Bisnis Kecil | Vanaila',
      description: 'Panduan praktis dengan daftar periksa: memilih website atau toko online, mengganti spreadsheet, dan memakai AI dengan aman. PDF gratis, tanpa email.'
    },
    name: 'Panduan',
    title: 'Putuskan dengan tepat sebelum membayar.',
    lead: 'Panduan praktis dengan daftar periksa yang bisa dicetak. Baca di sini atau unduh PDF-nya. Kami tidak meminta email Anda.',
    read: 'Baca panduannya',
    download: 'Unduh PDF',
    size: (pages: number, kb: number) => `${pages} halaman, ${kb} KB. Gratis, tanpa email.`,
    breadcrumb: 'Posisi halaman',
    contents: 'Isi panduan',
    updated: 'Diperbarui',
    others: 'Panduan lainnya',
    all: 'Semua panduan',
    band: { title: 'Mau gambaran lengkapnya?', text: 'Panduan kami membahas lebih dalam, dengan daftar periksa untuk Anda dan tim.' },
    closing: { title: 'Lebih suka dibicarakan?', cta: 'Tanya lewat WhatsApp', message: 'Halo Vanaila, saya sudah baca panduannya dan punya pertanyaan: ', note: 'Pendiri kami membalas dalam 24 jam kerja.' },
    pdf: {
      free: 'Panduan ini boleh dibagikan dengan bebas, asalkan tidak diubah.',
      latest: 'Versi terbaru selalu ada di',
      contact: 'Hubungi kami',
      reply: 'Pendiri kami membalas dalam 24 jam kerja.'
    }
  }
});
