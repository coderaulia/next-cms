import { existsSync, readdirSync, readFileSync } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { sharePicture } from '@/features/cms/sharePictures';
import { siteProfile } from '@/config/site-profile';
import { hasIndonesianPost, localizePosts } from '@/content/postsId';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { buildMetadata, withLanguages } from '@/features/cms/seo';
import { organizationSchema, postSchemas, productSchemas, serviceSchemas } from '@/features/cms/structuredData';
import { asTrackingSettings, cleanTrackingValue, usesGoogleTag, usesMetaPixel } from '@/features/cms/tracking';
import type { BlogPost, SiteSettings } from '@/features/cms/types';
import { validateSiteSettings } from '@/features/cms/validators';

const content = getDefaultContent();
const site: SiteSettings = {
  ...content.settings,
  baseUrl: 'https://vanaila.com',
  general: { ...content.settings.general, baseUrl: 'https://vanaila.com' }
};
const post = (slug: string): BlogPost => ({ ...content.blogPosts[0], id: slug, seo: { ...content.blogPosts[0].seo, slug } });

describe('Google and Bing ids', () => {
  it('takes the id out of a pasted snippet', () => {
    expect(cleanTrackingValue('googleSiteVerification', '<meta name="google-site-verification" content="abcDEF_123-abcDEF_123-x" />')).toBe(
      'abcDEF_123-abcDEF_123-x'
    );
    expect(cleanTrackingValue('googleAdsWhatsappLabel', 'AW-1234567890/AbC-D_efG')).toBe('AbC-D_efG');
    expect(cleanTrackingValue('googleAdsId', ' aw-1234567890/AbC-D_efG ')).toBe('AW-1234567890');
  });

  it('refuses anything else, so nothing odd reaches the page', () => {
    expect(cleanTrackingValue('googleAdsId', 'AW-1"><script>')).toBe('');
    expect(cleanTrackingValue('googleAnalyticsId', 'UA-123456-1')).toBe('');
    expect(cleanTrackingValue('metaPixelId', 'vanaila')).toBe('');
  });

  it('takes the Meta Pixel id as a number or from the whole code', () => {
    expect(cleanTrackingValue('metaPixelId', ' 123456789012345 ')).toBe('123456789012345');
    expect(cleanTrackingValue('metaPixelId', "fbq('init', '123456789012345');\nfbq('track', 'PageView');")).toBe('123456789012345');
    expect(usesMetaPixel({ tracking: asTrackingSettings({ metaPixelId: '123456789012345' }) })).toBe(true);
    expect(usesMetaPixel({ tracking: asTrackingSettings({}) })).toBe(false);
  });

  it('keeps the ids when settings are saved, and loads nothing without one', () => {
    const saved = validateSiteSettings({ ...site, tracking: { googleAdsId: 'AW-1234567890' } });
    expect(saved?.tracking.googleAdsId).toBe('AW-1234567890');
    expect(saved && usesGoogleTag(saved)).toBe(true);
    expect(usesGoogleTag({ tracking: asTrackingSettings({}) })).toBe(false);
  });
});

describe('structured data', () => {
  it('names the company, its place and its founder', () => {
    const org = organizationSchema(site);
    expect(org.address).toMatchObject({ addressLocality: 'Bogor', addressCountry: 'ID' });
    expect(org.founder).toMatchObject({ name: 'Aulia', url: 'https://vanaila.com/about#founder' });
  });

  it('gives the price each language shows', () => {
    const input = { pageId: 'service-official-business-email', path: '/official-business-email', title: 'Email | Vanaila', description: 'x' } as const;
    const price = (locale: string) => JSON.stringify(serviceSchemas(site, locale, input)[0].offers);
    expect(price('en')).toContain('"minPrice":150,"priceCurrency":"USD"');
    expect(price('id')).toContain('"minPrice":1500000,"priceCurrency":"IDR"');
  });

  it('offers no price for a product that is not on sale', () => {
    const [app] = productSchemas(site, 'en', { name: 'Flowraze', path: '/flowraze', description: '', image: '/a.png', category: 'BusinessApplication', system: 'Web browser' });
    expect(app.offers).toBeUndefined();
  });

  it('writes post dates in ISO form', () => {
    const [article] = postSchemas(site, 'en', { ...post('a'), publishedAt: '2026-06-02 02:00:00+00' }, 'https://vanaila.com/blog/a', false);
    expect(article.datePublished).toBe('2026-06-02T02:00:00.000Z');
  });
});

describe('Indonesian posts', () => {
  const posts = [post('english-only'), post('local-seo-indonesia-starter-guide')];

  it('come first for Indonesian readers and leave English readers alone', () => {
    expect(localizePosts(posts, 'id').map((item) => item.seo.slug)).toEqual(['local-seo-indonesia-starter-guide', 'english-only']);
    expect(localizePosts(posts, 'id')[0].title).toContain('SEO Lokal');
    expect(localizePosts(posts, 'en')).toEqual(posts);
    expect(hasIndonesianPost('constructor')).toBe(false);
  });

  it('written only in Indonesian stay out of the English list', () => {
    const own = post('cara-daftar-nib');
    own.seo = { ...own.seo, canonical: 'https://vanaila.com/id/blog/cara-daftar-nib' };
    const all = [post('english-only'), own];
    expect(localizePosts(all, 'en').map((item) => item.seo.slug)).toEqual(['english-only']);
    expect(localizePosts(all, 'id').map((item) => item.seo.slug)).toEqual(['cara-daftar-nib', 'english-only']);
  });
});

describe('share pictures', () => {
  it('replace the grey placeholder, in the language of the page', () => {
    const seo = { ...content.pages.home.seo, slug: 'ai-for-business', canonical: '', socialImage: 'https://placehold.co/1200x630/png' };
    const page = buildMetadata(site, seo, 'AI', '');
    expect(page.twitter?.images).toEqual(['/og/ai-for-business-en.jpg']);
    expect(withLanguages(page, site, seo, 'id').openGraph?.images).toEqual(['/og/ai-for-business-id.jpg']);
  });

  it('leave a real picture alone', () => {
    const seo = { ...content.pages.home.seo, slug: 'ai-for-business', socialImage: 'https://example.com/a.jpg' };
    expect(buildMetadata(site, seo, 'AI', '').openGraph?.images).toEqual([{ url: 'https://example.com/a.jpg' }]);
  });
});

describe('share pictures', () => {
  it('exist for every page and language', () => {
    for (const slug of Object.keys(content.pages).map((id) => content.pages[id as keyof typeof content.pages].seo.slug).concat('templates', 'partnership')) {
      for (const locale of ['en', 'id']) expect(existsSync(`public${sharePicture(slug, locale)}`), `${slug} ${locale}`).toBe(true);
    }
  });
});

describe('sitemap', () => {
  afterEach(() => vi.resetModules());

  it('lists both languages of a translated post and each address once', async () => {
    vi.doMock('@/features/cms/publicApi', () => ({
      getSiteSettings: async () => site,
      getPublishedPages: async () => Object.values(content.pages),
      getPublishedBlogPosts: async () => [
        post('english-only'),
        post('local-seo-indonesia-starter-guide'),
        { ...post('hidden'), seo: { ...post('hidden').seo, noIndex: true } },
        { ...post('moved'), seo: { ...post('moved').seo, canonical: '/templates/moved' } },
        { ...post('only-id'), seo: { ...post('only-id').seo, canonical: 'https://vanaila.com/id/blog/only-id' } }
      ],
      getPublishedPortfolioProjects: async () => []
    }));
    vi.resetModules();
    const urls = (await (await import('@/app/sitemap')).default()).map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain('https://vanaila.com/id/blog/local-seo-indonesia-starter-guide');
    expect(urls).toContain('https://vanaila.com/id/blog');
    expect(urls).not.toContain('https://vanaila.com/id/blog/english-only');
    expect(urls.filter((url) => /hidden|moved/.test(url))).toEqual([]);
    expect(urls.filter((url) => url.endsWith('/only-id'))).toEqual(['https://vanaila.com/id/blog/only-id']);
    for (const { href } of siteProfile.navigation.productLinks) expect(urls).toContain(`https://vanaila.com/id${href}`);
    vi.doUnmock('@/features/cms/publicApi');
  });
});

describe('demo websites', () => {
  it('stay out of search results: the host serves these files itself, so the tag has to be inside', () => {
    const folder = 'public/templates-static/';
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.html'))) {
      expect(readFileSync(folder + file, 'utf8').includes('<meta name="robots" content="noindex">'), file).toBe(true);
    }
  });
});
