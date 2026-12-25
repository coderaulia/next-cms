import type { Metadata } from 'next';

import { hasSharePicture, ownSharePicture, sharePicture } from './sharePictures';
import type { SeoFields, SiteSettings } from './types';

const absoluteUrl = (baseUrl: string, candidate: string) => {
  if (!candidate || candidate.trim().length === 0) return baseUrl;
  try {
    return new URL(candidate, baseUrl).toString();
  } catch {
    return baseUrl;
  }
};

function resolveTitle(site: SiteSettings, seoTitle: string, fallbackTitle: string) {
  const baseTitle = seoTitle.trim() || fallbackTitle.trim();
  if (!baseTitle) return site.general.siteName;

  // Respect explicit SEO title verbatim; apply template only for fallback-derived titles.
  if (seoTitle.trim().length > 0) return seoTitle.trim();

  const template = site.seo.titleTemplate?.trim() || '%page_title% | %site_name%';
  const resolved = template
    .replaceAll('%page_title%', baseTitle)
    .replaceAll('%site_name%', site.general.siteName)
    .trim();

  return resolved.length > 0 ? resolved : `${baseTitle} | ${site.general.siteName}`;
}

export function buildCanonical(baseUrl: string, slug: string, explicitCanonical?: string) {
  if (explicitCanonical && explicitCanonical.trim().length > 0) {
    return absoluteUrl(baseUrl, explicitCanonical);
  }
  const path = slug ? `/${slug}` : '/';
  return absoluteUrl(baseUrl, path);
}

/**
 * For pages that exist in English and Indonesian: each version is its own main address,
 * and both point to each other. A canonical set by an editor to another address keeps the last word.
 */
export function withLanguages(metadata: Metadata, site: SiteSettings, seo: SeoFields, locale: string): Metadata {
  const path = seo.slug ? `/${seo.slug}` : '';
  const en = absoluteUrl(site.general.baseUrl, path || '/');
  const chosen = buildCanonical(site.general.baseUrl, seo.slug, seo.canonical);
  if (chosen.replace(/\/$/, '') !== en.replace(/\/$/, '')) return metadata;
  const id = absoluteUrl(site.general.baseUrl, `/id${path}`);
  const canonical = locale === 'id' ? id : en;
  const picture = metadata.twitter?.images;
  const ownPicture = Array.isArray(picture) && typeof picture[0] === 'string' && picture[0].startsWith('/og/');
  const images = ownPicture ? { images: [sharePicture(seo.slug, locale)] } : {};
  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical, languages: { en, id, 'x-default': en } },
    openGraph: { ...metadata.openGraph, url: canonical, ...images },
    twitter: { ...metadata.twitter, ...images }
  };
}

type ArticleMeta = {
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
};

export function buildMetadata(
  site: SiteSettings,
  seo: SeoFields,
  fallbackTitle: string,
  fallbackDescription: string,
  coverImage?: string,
  article?: ArticleMeta
): Metadata {
  const title = resolveTitle(site, seo.metaTitle, fallbackTitle);
  const description =
    seo.metaDescription || fallbackDescription || site.seo.defaultMetaDescription || '';
  const canonical = buildCanonical(site.general.baseUrl, seo.slug, seo.canonical);
  // The page's own picture first; our drawn one replaces the grey placeholder.
  const ogImage =
    [seo.socialImage, coverImage, ownSharePicture(seo.slug) ? undefined : site.seo.defaultOgImage].find(hasSharePicture) ??
    sharePicture(seo.slug);
  const keywords = Array.isArray(seo.keywords)
    ? seo.keywords
        .map((keyword) => keyword.trim())
        .filter((keyword, index, list) => keyword.length > 0 && list.indexOf(keyword) === index)
    : [];
  const noIndex = seo.noIndex || site.seo.defaultNoIndex || site.reading.discourageSearchEngines;

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: article
      ? {
          title,
          description,
          type: 'article',
          url: canonical,
          images: ogImage ? [{ url: ogImage }] : [],
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          authors: article.authors,
          tags: article.tags
        }
      : {
          title,
          description,
          type: 'website',
          url: canonical,
          images: ogImage ? [{ url: ogImage }] : []
        },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : []
    }
  };
}

