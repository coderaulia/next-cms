import { beforeEach, describe, expect, it, vi } from 'vitest';

import sitemap from '@/app/sitemap';
import { getDefaultContent } from '@/features/cms/defaultContent';
import * as publicApi from '@/features/cms/publicApi';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import type { SeoFields, SiteSettings } from '@/features/cms/types';

vi.mock('@/features/cms/publicApi');

const { settings, pages } = getDefaultContent();
const site: SiteSettings = {
  ...settings,
  baseUrl: 'https://example.com',
  general: { ...settings.general, baseUrl: 'https://example.com' }
};
const seo: SeoFields = {
  metaTitle: 'About',
  metaDescription: 'About us',
  slug: 'about',
  canonical: '',
  socialImage: '',
  noIndex: false
};
const metadataFor = (fields: SeoFields, locale: string) =>
  withLanguages(buildMetadata(site, fields, '', ''), site, fields, locale);

describe('search tags of translated pages', () => {
  it('gives each language its own main address and links both', () => {
    const languages = {
      en: 'https://example.com/about',
      id: 'https://example.com/id/about',
      'x-default': 'https://example.com/about'
    };
    expect(metadataFor(seo, 'en').alternates).toEqual({ canonical: languages.en, languages });
    expect(metadataFor(seo, 'id').alternates).toEqual({ canonical: languages.id, languages });
  });

  it('handles the home page', () => {
    expect(metadataFor({ ...seo, slug: '' }, 'id').alternates?.canonical).toBe('https://example.com/id');
  });

  it('treats a canonical that repeats the page address as not set', () => {
    const metadata = metadataFor({ ...seo, canonical: 'https://example.com/about/' }, 'id');
    expect(metadata.alternates?.canonical).toBe('https://example.com/id/about');
  });

  it('keeps a canonical set by an editor to another address', () => {
    const metadata = metadataFor({ ...seo, canonical: 'https://other.com/x' }, 'id');
    expect(metadata.alternates?.canonical).toBe('https://other.com/x');
  });
});

describe('sitemap', () => {
  beforeEach(() => {
    vi.mocked(publicApi.getSiteSettings).mockResolvedValue({
      ...site,
      reading: { ...site.reading, discourageSearchEngines: false },
      seo: { ...site.seo, defaultNoIndex: false },
      sitemap: { ...site.sitemap, enabled: true, includePages: true }
    });
    vi.mocked(publicApi.getPublishedBlogPosts).mockResolvedValue([]);
    vi.mocked(publicApi.getPublishedPortfolioProjects).mockResolvedValue([]);
    // A product page stored in the CMS is also in the fixed list.
    vi.mocked(publicApi.getPublishedPages).mockResolvedValue([
      ...Object.values(pages),
      { ...pages.about, id: 'lms' as typeof pages.about.id, seo: { ...pages.about.seo, slug: 'lms' } }
    ]);
  });

  it('lists every address once, with both languages of translated pages', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain('https://example.com/lms');
    expect(urls).not.toContain('https://example.com/id/templates');
    expect(urls).toEqual(
      expect.arrayContaining(
        ['', '/about', '/lms', '/products', '/website-development'].map((path) => `https://example.com/id${path}`)
      )
    );
  });
});
