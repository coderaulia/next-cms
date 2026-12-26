import type { ServiceDetailPageId } from './site-profile';

/**
 * Websites we host at vanaila.com/w/<slug> for businesses that have no domain yet.
 * The page of each one is public/sites/<slug>/index.html, with its own files next to it.
 * They run cut off from the rest of the site (see src/proxy.ts), so they cannot store anything in the browser:
 * a shop that takes payments needs its own domain.
 */
export type ClientSite = {
  slug: string;
  name: string;
  service: ServiceDetailPageId;
  /** A made-up company that shows what we can build: stays out of search engines and says so on the page. */
  concept?: boolean;
  /** Set this when the business has its own domain, such as "https://tokosinar.com": the old address then leads there. */
  movedTo?: string;
};

export const clientSites: readonly ClientSite[] = [
  { slug: 'tilu-rupa', name: 'Tilu Rupa', service: 'service-website-development', concept: true },
  { slug: 'sawindra-lestari', name: 'Sawindra Lestari', service: 'service-website-development', concept: true },
  { slug: 'sandangkala', name: 'Sandangkala', service: 'service-secure-online-shops', concept: true },
  { slug: 'embunara', name: 'Embunara', service: 'service-secure-online-shops', concept: true },
  { slug: 'dermaga-dingin', name: 'Dermaga Dingin', service: 'service-custom-business-tools', concept: true },
  { slug: 'alat-tegap', name: 'Alat Tegap', service: 'service-custom-business-tools', concept: true }
];

export const clientSitePath = (slug: string) => `/w/${slug}`;
export const clientSiteFile = (slug: string) => `/sites/${slug}/index.html`;

/** The site behind an address such as "/w/tilu-rupa"; a slash at the end or capitals are fine. */
export function clientSiteAt(pathname: string, sites = clientSites) {
  const slug = /^\/w\/([^/]+)\/?$/.exec(pathname)?.[1].toLowerCase();
  return slug ? sites.find((site) => site.slug === slug) : undefined;
}
