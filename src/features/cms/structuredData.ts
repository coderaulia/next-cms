import { schemaPrice, servicePricesMillion } from '@/config/offers';
import { siteProfile, type ServiceDetailPageId } from '@/config/site-profile';
import { videoCover, videoFile, videoSamples, videosCopy, type VideoSlug } from '@/config/videos';
import { guideFiles } from '@/content/guides';
import type { Guide } from '@/content/guides/types';
import { copyFor } from '@/i18n/pageCopy';

import { hasSharePicture, sharePicture } from './sharePictures';
import type { BlogPost, SiteSettings } from './types';

/** Facts for search engines (schema.org). Everything here must also be visible on the page it is added to. */
type Schema = Record<string, unknown>;
type Crumb = { name: string; path: string };

const context = 'https://schema.org';
const places = {
  en: { home: 'Home', services: 'Services', products: 'Products', blog: 'Insights', guides: 'Guides', portfolio: 'Our work' },
  id: { home: 'Beranda', services: 'Layanan', products: 'Produk', blog: 'Artikel', guides: 'Panduan', portfolio: 'Hasil kerja' }
};

export const placeNames = (locale: string) => copyFor(places, locale);

const absolute = (settings: SiteSettings, path: string) => new URL(path, settings.general.baseUrl).toString();
const organizationId = (settings: SiteSettings) => absolute(settings, '/#organization');
const localized = (path: string, locale: string) => (locale === 'id' ? `/id${path === '/' ? '' : path}` : path);

/** Store timestamps come back as "2026-06-12 08:50:45+00"; schema.org wants ISO 8601. */
export function isoDate(value: string | null | undefined) {
  const date = new Date(value ?? '');
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function organizationSchema(settings: SiteSettings): Schema {
  const { organization } = siteProfile;
  const { contact, branding, general } = settings;
  const phone = contact.whatsappValue.replace(/[^\d+]/g, '');
  const profiles = [contact.instagramHref].filter((href) => /^https:\/\//.test(href));
  return {
    '@context': context,
    '@type': ['Organization', 'ProfessionalService'],
    '@id': organizationId(settings),
    name: general.siteName,
    legalName: organization.legalName,
    url: general.baseUrl,
    logo: branding.headerLogo || undefined,
    image: branding.headerLogo || undefined,
    email: contact.emailValue || undefined,
    telephone: phone || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.addressLine1 || undefined,
      addressLocality: organization.locality,
      addressRegion: organization.region,
      addressCountry: organization.country
    },
    areaServed: ['Indonesia', 'Worldwide'],
    knowsLanguage: ['id', 'en'],
    founder: {
      '@type': 'Person',
      name: organization.founder.name,
      jobTitle: 'Founder',
      url: absolute(settings, organization.founder.url)
    },
    sameAs: profiles.length > 0 ? profiles : undefined
  };
}

/** The first crumb is always the home page. */
export function breadcrumbSchema(settings: SiteSettings, locale: string, crumbs: Crumb[]): Schema {
  return {
    '@context': context,
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: placeNames(locale).home, path: '/' }, ...crumbs].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absolute(settings, localized(path, locale))
    }))
  };
}

/** A search title without the brand after the bar. */
const plainTitle = (title: string) => title.split(' | ')[0].trim();

type ServiceInput = { pageId: ServiceDetailPageId; path: string; title: string; description: string };

export function serviceSchemas(settings: SiteSettings, locale: string, { pageId, path, title, description }: ServiceInput): Schema[] {
  const name = plainTitle(title);
  return [
    {
      '@context': context,
      '@type': 'Service',
      name,
      description,
      url: absolute(settings, localized(path, locale)),
      provider: { '@id': organizationId(settings) },
      areaServed: ['Indonesia', 'Worldwide'],
      offers: {
        '@type': 'Offer',
        priceSpecification: { '@type': 'PriceSpecification', ...minimum(servicePricesMillion[pageId], locale, pageId) }
      }
    },
    breadcrumbSchema(settings, locale, [
      { name: placeNames(locale).services, path: '/service' },
      { name, path }
    ])
  ];
}

/** Our service prices are starting prices, so they are given as the lowest price. */
function minimum(amount: number, locale: string, service: string) {
  const { price, priceCurrency } = schemaPrice(amount, locale, service);
  return { minPrice: price, priceCurrency };
}

type ProductInput = {
  name: string;
  path: string;
  description: string;
  image: string;
  category: 'BusinessApplication' | 'EducationalApplication' | 'UtilitiesApplication' | 'MultimediaApplication';
  system: string;
  /** In millions of rupiah; 0 is free. Leave it out for a product that is not on sale yet. */
  price?: number;
  monthly?: boolean;
};

function productPrice(amount: number, locale: string, monthly = false) {
  const price = schemaPrice(amount, locale);
  return monthly ? { ...price, priceSpecification: { '@type': 'UnitPriceSpecification', ...price, unitCode: 'MON' } } : price;
}

export function productSchemas(settings: SiteSettings, locale: string, product: ProductInput): Schema[] {
  const url = absolute(settings, localized(product.path, locale));
  return [
    {
      '@context': context,
      '@type': 'SoftwareApplication',
      name: product.name,
      description: product.description,
      url,
      image: absolute(settings, product.image),
      applicationCategory: product.category,
      operatingSystem: product.system,
      publisher: { '@id': organizationId(settings) },
      offers: product.price === undefined ? undefined : { '@type': 'Offer', url, ...productPrice(product.price, locale, product.monthly) }
    },
    breadcrumbSchema(settings, locale, [
      { name: placeNames(locale).products, path: '/products' },
      { name: product.name, path: product.path }
    ])
  ];
}

export function videoSchemas(settings: SiteSettings, locale: string, slugs: readonly VideoSlug[]): Schema[] {
  const t = copyFor(videosCopy, locale);
  return slugs.map((slug) => {
    const video = videoSamples[slug];
    const title = copyFor(video.title, locale);
    return {
      '@context': context,
      '@type': 'VideoObject',
      name: title,
      description: `${title} ${t.kinds[video.kind]}, ${t.seconds(video.seconds)}. ${video.demo ? `${t.demo}: ` : ''}${video.brand}.`,
      thumbnailUrl: absolute(settings, videoCover(slug)),
      contentUrl: absolute(settings, videoFile(slug)),
      uploadDate: `${video.added}T00:00:00+07:00`,
      duration: `PT${video.seconds}S`,
      inLanguage: 'english' in video ? 'en' : 'id'
    };
  });
}

export function postSchemas(settings: SiteSettings, locale: string, post: BlogPost, url: string, translated: boolean): Schema[] {
  const organization = { '@id': organizationId(settings), '@type': 'Organization', name: settings.general.siteName, url: settings.general.baseUrl };
  const { founder } = siteProfile.organization;
  // "Vanaila Editorial" is the team, not a person.
  const byTeam = !post.author || post.author.toLowerCase().includes('vanaila');
  const byFounder = post.author.toLowerCase().startsWith(founder.name.toLowerCase());
  const picture = [post.seo.socialImage, post.coverImage, settings.defaultOgImage].find(hasSharePicture) ?? sharePicture('', locale);
  return [
    {
      '@context': context,
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: absolute(settings, picture),
      inLanguage: translated ? locale : 'en',
      author: byTeam
        ? { ...organization, name: post.author || organization.name, '@id': undefined, url: absolute(settings, '/about') }
        : { '@type': 'Person', name: post.author, url: byFounder ? absolute(settings, founder.url) : undefined },
      publisher: { ...organization, logo: settings.organizationLogo ? { '@type': 'ImageObject', url: settings.organizationLogo } : undefined },
      mainEntityOfPage: url,
      datePublished: isoDate(post.publishedAt || post.updatedAt),
      dateModified: isoDate(post.updatedAt)
    },
    breadcrumbSchema(settings, translated ? locale : 'en', [
      { name: placeNames(translated ? locale : 'en').blog, path: '/blog' },
      { name: post.title, path: `/blog/${post.seo.slug}` }
    ])
  ];
}

export function guideSchemas(settings: SiteSettings, locale: string, guide: Guide): Schema[] {
  const { title, lead } = copyFor(guide.copy, locale);
  const path = `/guides/${guide.slug}`;
  const organization = { '@id': organizationId(settings), '@type': 'Organization', name: settings.general.siteName, url: settings.general.baseUrl };
  return [
    {
      '@context': context,
      '@type': 'Article',
      headline: title,
      description: lead,
      image: absolute(settings, sharePicture(path.slice(1), locale)),
      inLanguage: locale === 'id' ? 'id' : 'en',
      isAccessibleForFree: true,
      author: organization,
      publisher: { ...organization, logo: settings.organizationLogo ? { '@type': 'ImageObject', url: settings.organizationLogo } : undefined },
      mainEntityOfPage: absolute(settings, localized(path, locale)),
      datePublished: `${guide.published}T00:00:00+07:00`,
      dateModified: `${guide.updated}T00:00:00+07:00`,
      encoding: { '@type': 'MediaObject', contentUrl: absolute(settings, guideFiles(guide.slug, locale).pdf), encodingFormat: 'application/pdf' }
    },
    breadcrumbSchema(settings, locale, [
      { name: placeNames(locale).guides, path: '/guides' },
      { name: title, path }
    ])
  ];
}
