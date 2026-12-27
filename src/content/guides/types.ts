import type { Tone } from '@/components/brand';
import type { ServiceDetailPageId } from '@/config/site-profile';
import type { PageCopy } from '@/i18n/pageCopy';

export type GuideSection = {
  title: string;
  /** Markdown: paragraphs, lists, **bold** and links. Links to our own pages start with "/", without a language. */
  text?: string;
  table?: { head: string[]; rows: string[][] };
  /** Boxes to tick, on the page and on paper. */
  checks?: string[];
  /** Markdown after the table or the boxes. */
  after?: string;
};

export type GuideCopy = {
  seo: { title: string; description: string };
  title: string;
  lead: string;
  /** Who it is for, in a few words. */
  reader: string;
  sections: GuideSection[];
  offer: { title: string; text: string; cta: string; message: string };
};

export type Guide = {
  slug: string;
  tone: Tone;
  /** YYYY-MM-DD. Change `updated` when the advice changes. */
  published: string;
  updated: string;
  services: ServiceDetailPageId[];
  copy: PageCopy<GuideCopy>;
};
