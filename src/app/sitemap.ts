import type { MetadataRoute } from 'next';

import { siteProfile } from '@/config/site-profile';
import { guides } from '@/content/guides';
import { hasIndonesianPost, isIndonesianPost } from '@/content/postsId';
import { hasIndonesianProject } from '@/content/projectsId';
import {
  getPublishedBlogPosts,
  getPublishedPages,
  getPublishedPortfolioProjects,
  getSiteSettings
} from '@/features/cms/publicApi';
import { buildCanonical } from '@/features/cms/seo';
import type { SeoFields } from '@/features/cms/types';

// Pages with an Indonesian version under /id. Product pages are known by their address: some also exist in the CMS.
const { productsIndex, productLinks } = siteProfile.navigation;
const translatedPageIds = new Set<string>(['home', 'about', 'service', 'contact', 'partnership', ...siteProfile.routing.serviceDetailPageIds]);
const translatedPaths = new Set<string>([productsIndex.href, '/blog', '/portfolio', '/templates', '/wedding-invitations', '/guides', ...guides.map(({ slug }) => `/guides/${slug}`), ...productLinks.map((product) => product.href)]);

type Entry = MetadataRoute.Sitemap[number];

/** The page itself, plus its Indonesian version when there is one, each naming the other. */
function inEveryLanguage(baseUrl: string, path: string, translated: boolean, entry: Omit<Entry, 'url'>): Entry[] {
  const en = `${baseUrl}${path}`;
  if (!translated) return [{ url: en, ...entry }];
  const id = `${baseUrl}/id${path}`;
  const alternates = { languages: { en, id, 'x-default': en } };
  return [
    { url: en, ...entry, alternates },
    { url: id, ...entry, alternates }
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, pages, posts, portfolioProjects] = await Promise.all([
    getSiteSettings(),
    getPublishedPages(),
    getPublishedBlogPosts(),
    getPublishedPortfolioProjects()
  ]);

  const indexingBlocked =
    settings.reading.discourageSearchEngines || settings.seo.defaultNoIndex;

  const isLocalhost = /localhost|127\.0\.0\.1/i.test(settings.baseUrl);

  if (!settings.sitemap.enabled || indexingBlocked || isLocalhost) {
    return [];
  }

  const withLastModified = settings.sitemap.includeLastModified;

  // Store timestamps come back in Postgres format ("2026-06-12 08:05:00+00"),
  // which is not valid sitemap lastmod. Convert to Date so Next emits W3C ISO.
  const toLastModified = (value: string | null | undefined) => {
    if (!withLastModified || !value) return undefined;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
  };

  // A page hidden from search engines, or whose main address is another page, does not belong here.
  const isListed = (seo: SeoFields, path: string) =>
    !seo.noIndex &&
    buildCanonical(settings.baseUrl, path, seo.canonical).replace(/\/$/, '') ===
      buildCanonical(settings.baseUrl, path).replace(/\/$/, '');

  const pageEntries: MetadataRoute.Sitemap = settings.sitemap.includePages
    ? pages.filter(({ seo }) => isListed(seo, seo.slug)).flatMap((page) => {
        const path = page.seo.slug ? `/${page.seo.slug}` : '';
        return inEveryLanguage(settings.baseUrl, path, translatedPageIds.has(page.id) || translatedPaths.has(path), {
          lastModified: toLastModified(page.updatedAt),
          changeFrequency: 'weekly',
          priority: page.id === 'home' ? 1 : 0.7
        });
      })
    : [];

  const blogEntries: MetadataRoute.Sitemap = settings.sitemap.includePosts
    ? posts.flatMap((post) => {
        const { seo } = post;
        const entry = { lastModified: toLastModified(post.updatedAt), changeFrequency: 'weekly' as const, priority: 0.6 };
        if (isIndonesianPost(post)) {
          return isListed(seo, `id/blog/${seo.slug}`) ? [{ url: `${settings.baseUrl}/id/blog/${seo.slug}`, ...entry }] : [];
        }
        if (!isListed(seo, `blog/${seo.slug}`)) return [];
        return inEveryLanguage(settings.baseUrl, `/blog/${seo.slug}`, hasIndonesianPost(seo.slug), entry);
      })
    : [];

  const portfolioEntries: MetadataRoute.Sitemap = settings.sitemap.includePortfolio
    ? portfolioProjects.filter(({ seo }) => isListed(seo, `portfolio/${seo.slug}`)).flatMap((project) =>
        inEveryLanguage(settings.baseUrl, `/portfolio/${project.seo.slug}`, hasIndonesianProject(project.seo.slug), {
          lastModified: toLastModified(project.updatedAt),
          changeFrequency: 'monthly',
          priority: project.featured ? 0.8 : 0.6
        })
      )
    : [];

  const staticPages: Array<[path: string, changeFrequency: Entry['changeFrequency'], priority: number]> = [
    ['/products', 'monthly', 0.8],
    ['/psikotest', 'monthly', 0.8],
    ['/hris', 'monthly', 0.8],
    ['/flowraze', 'monthly', 0.8],
    ['/atelier', 'monthly', 0.8],
    ['/lms', 'monthly', 0.8],
    ['/muzikplayer', 'monthly', 0.8],
    ['/vanailachat', 'weekly', 0.9],
    ['/wedding-invitations', 'monthly', 0.8],
    ['/templates', 'monthly', 0.6],
    ['/blog', 'daily', 0.8],
    ['/portfolio', 'weekly', 0.7],
    ['/guides', 'monthly', 0.7]
  ];
  const staticEntries = staticPages.flatMap(([path, changeFrequency, priority]) =>
    inEveryLanguage(settings.baseUrl, path, translatedPaths.has(path), { changeFrequency, priority })
  );

  const guideEntries = guides.flatMap(({ slug, updated }) =>
    inEveryLanguage(settings.baseUrl, `/guides/${slug}`, true, { lastModified: toLastModified(updated), changeFrequency: 'monthly', priority: 0.7 })
  );

  // Product pages can exist in the CMS as well as in the fixed list: keep the first of each address.
  const seen = new Set<string>();
  return [...pageEntries, ...staticEntries, ...guideEntries, ...blogEntries, ...portfolioEntries].filter(
    ({ url }) => !seen.has(url) && seen.add(url)
  );
}
