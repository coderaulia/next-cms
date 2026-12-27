import type { PageId } from '@/features/cms/types';

export const siteProfile = {
  brand: {
    mark: 'V',
    wordmark: 'vanaila.'
  },
  /** Facts for search engines that the CMS settings do not hold. */
  organization: {
    legalName: 'PT Vanaila Digital Vision',
    locality: 'Bogor',
    region: 'West Java',
    country: 'ID',
    founder: { name: 'Aulia', url: '/about#founder' }
  },
  navigation: {
    guidesIndex: { href: '/guides', label: 'Free guides' },
    productsIndex: { href: '/products', label: 'All Products' },
    productLinks: [
      { href: '/psikotest', label: 'Psikotest' },
      { href: '/hris', label: 'Vanaila HRIS' },
      { href: '/flowraze', label: 'Flowraze' },
      { href: '/lms', label: 'Vanaila LMS' },
      { href: '/atelier', label: 'Vanaila Studio' },
      { href: '/vanailachat', label: 'VanailaChat' },
      { href: '/muzikplayer', label: 'MuzikPlayer' }
    ],
    primaryPageOrder: ['home', 'about', 'service', 'product-hris', 'partnership', 'contact'] as const satisfies readonly PageId[],
    fallbackNavigator: [
      { href: '/', label: 'Home' },
      { href: '/about', label: 'About Us' },
      { href: '/service', label: 'Services' },
      { href: '/products', label: 'Products' },
      { href: '/blog', label: 'Insights' },
      { href: '/partnership', label: 'Partnership' },
      { href: '/contact', label: 'Contact' }
    ],
    fallbackServices: [
      { href: '/website-development', label: 'Business websites' },
      { href: '/secure-online-shops', label: 'Online shops' },
      { href: '/custom-business-tools', label: 'Custom business tools' },
      { href: '/ai-for-business', label: 'AI for business' },
      { href: '/marketing-videos', label: 'Marketing videos' },
      { href: '/mobile-business-app', label: 'Mobile apps' },
      { href: '/official-business-email', label: 'Business email' },
      { href: '/templates', label: 'Templates' }
    ],
    // Shown in the footer and on the home page even when the CMS content predates them.
    newServices: [
      { href: '/ai-for-business', label: 'AI for business' },
      { href: '/marketing-videos', label: 'Marketing videos' },
      { href: '/wedding-invitations', label: 'Wedding invitations' }
    ]
  },
  routing: {
    reservedSlugs: ['admin', 'api', 'blog', 'sitemap.xml', 'robots.txt', 'portfolio', 'privacy-policy', 'terms', 'data-collection', 'cookie-policy', 'data-requests', 'products', 'atelier', 'lms', 'templates', 'muzikplayer', 'vanailachat', 'vanaila-chat', 'inv', 'guides', 'wedding-invitations', 'my-invitations'] as const,
    serviceDetailPageIds: [
      'service-website-development',
      'service-custom-business-tools',
      'service-ai-for-business',
      'service-marketing-videos',
      'service-secure-online-shops',
      'service-mobile-business-app',
      'service-official-business-email'
    ] as const satisfies readonly PageId[]
  }
} as const;

export type ServiceDetailPageId = (typeof siteProfile.routing.serviceDetailPageIds)[number];

export function isReservedPublicSlug(slug: string) {
  return siteProfile.routing.reservedSlugs.includes(slug as (typeof siteProfile.routing.reservedSlugs)[number]);
}

export function isServiceDetailPageId(id: PageId): id is ServiceDetailPageId {
  return siteProfile.routing.serviceDetailPageIds.includes(id as ServiceDetailPageId);
}

/** The portfolio also shows work without a client, so a menu saved with the old name reads "Our work". */
export const englishMenuLabel = (link: { href: string; label: string }) =>
  link.href === '/portfolio' && link.label === 'Client work' ? 'Our work' : link.label;

type MenuLink = { href: string; label: string; enabled?: boolean; children?: MenuLink[] };

const isProductsLink = (link: MenuLink) =>
  link.href === '/products' || link.href === '#products' || link.label.trim().toLowerCase() === 'products';

// Guarantees a Products dropdown containing every product page, even when CMS nav settings predate a product.
// Links the CMS already lists (enabled or not) are left untouched.
export function withProductsMenu<T extends MenuLink>(links: readonly T[]): MenuLink[] {
  const { productsIndex, productLinks } = siteProfile.navigation;
  const index = links.findIndex(isProductsLink);
  const existing = index >= 0 ? links[index] : undefined;
  if (existing?.enabled === false) return [...links];

  const children: MenuLink[] = existing?.children ?? [];
  const known = new Set(children.map((child) => child.href));
  const group: MenuLink = {
    ...existing,
    href: existing?.href ?? '#products',
    label: existing?.label ?? 'Products',
    children: [
      ...(known.has(productsIndex.href) ? [] : [productsIndex]),
      ...children,
      ...productLinks.filter((product) => !known.has(product.href))
    ]
  };

  if (existing) return links.map((link, i) => (i === index ? group : link));
  const serviceIndex = links.findIndex((link) => /\/service/.test(link.href));
  const at = serviceIndex >= 0 ? serviceIndex : Math.min(3, links.length);
  return [...links.slice(0, at), group, ...links.slice(at)];
}

// Links the CMS already lists (enabled or not) are left untouched.
export function withNewServices<T extends MenuLink>(links: readonly T[]): MenuLink[] {
  const known = new Set(links.map((link) => link.href));
  return [...links, ...siteProfile.navigation.newServices.filter((service) => !known.has(service.href))];
}

/** The guides came later than most saved menus, so the footer adds them. Links the CMS already lists are left untouched. */
export function withGuides<T extends MenuLink>(links: readonly T[]): MenuLink[] {
  const { guidesIndex } = siteProfile.navigation;
  return links.some(({ href }) => href === guidesIndex.href) ? [...links] : [...links, guidesIndex];
}

export function withProductLinks<T extends MenuLink>(links: readonly T[]): MenuLink[] {
  const known = new Set(links.map((link) => link.href));
  return [...siteProfile.navigation.productLinks.filter((product) => !known.has(product.href)), ...links];
}
