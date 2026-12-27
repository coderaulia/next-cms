import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import en from '../../messages/en.json';
import id from '../../messages/id.json';
import files from '@/config/guide-files.json';
import { siteProfile, withGuides } from '@/config/site-profile';
import { guideFiles, guides } from '@/content/guides';
import { guideHash } from '@/content/guides/hash';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { ownSharePicture, sharePicture } from '@/features/cms/sharePictures';
import { guideSchemas } from '@/features/cms/structuredData';

const locales = ['en', 'id'] as const;
const made: Record<string, Record<string, { hash: string }>> = files;

describe('the guides', () => {
  it.each(guides.flatMap((guide) => locales.map((locale) => [guide.slug, locale, guide] as const)))('%s (%s) has a PDF with the same words as the page', (slug, locale, guide) => {
    expect(made[slug]?.[locale]?.hash, 'Run: npx tsx scripts/make-guide-pdfs.tsx').toBe(guideHash(guide, locale));
    const { pdf, cover, pages } = guideFiles(slug, locale);
    for (const file of [pdf, cover, sharePicture(`guides/${slug}`, locale)]) expect(existsSync(`public${file.split('?')[0]}`), file).toBe(true);
    expect(ownSharePicture(`guides/${slug}`)).toBe(true);
    expect(pages).toBeGreaterThan(2);
  });

  it('have the same parts in both languages', () => {
    const shape = (guide: (typeof guides)[number], locale: 'en' | 'id') =>
      guide.copy[locale].sections.map(({ text, table, checks, after }) => [Boolean(text), table?.rows.length, table?.head.length, checks?.length, Boolean(after)]);
    for (const guide of guides) {
      expect(shape(guide, 'id')).toEqual(shape(guide, 'en'));
      for (const locale of locales) {
        for (const { table } of guide.copy[locale].sections) for (const row of table?.rows ?? []) expect(row).toHaveLength(table!.head.length);
        expect(guide.copy[locale].seo.title.length).toBeLessThanOrEqual(65);
        expect(guide.copy[locale].seo.description.length).toBeLessThanOrEqual(160);
      }
    }
  });

  it('tell search engines about the page in the right language', () => {
    const [article] = guideSchemas(getDefaultContent().settings, 'id', guides[0]);
    expect(article).toMatchObject({ inLanguage: 'id', headline: guides[0].copy.id.title, mainEntityOfPage: expect.stringContaining(`/id/guides/${guides[0].slug}`) });
  });

  it('are in the footer once, unless the CMS lists or hides them', () => {
    const { guidesIndex, fallbackNavigator } = siteProfile.navigation;
    expect(withGuides(fallbackNavigator).at(-1)).toEqual(guidesIndex);
    // An Indonesian word only counts when English has the same key.
    expect([en, id].map(({ nav }) => nav.links['/guides'])).toEqual([guidesIndex.label, 'Panduan gratis']);
    const hidden = [{ href: '/guides', label: 'Guides', enabled: false }];
    expect(withGuides(hidden)).toEqual(hidden);
  });
});
