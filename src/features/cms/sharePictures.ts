/**
 * Pictures shown when a page is shared, in public/og/<name>-<locale>.jpg (1200 × 630). They stand in wherever the CMS
 * still holds the grey placeholder. Make them again with scripts/capture-share-pictures.mjs.
 */
const names = {
  '': 'home',
  'website-development': 'website-development',
  'secure-online-shops': 'secure-online-shops',
  'custom-business-tools': 'custom-business-tools',
  'ai-for-business': 'ai-for-business',
  'marketing-videos': 'marketing-videos',
  'mobile-business-app': 'mobile-business-app',
  'official-business-email': 'official-business-email',
  partnership: 'partnership',
  templates: 'templates',
  'wedding-invitations': 'wedding-invitations',
  guides: 'guides',
  'guides/website-or-online-shop': 'guide-website-or-online-shop',
  'guides/from-spreadsheet-to-business-tool': 'guide-from-spreadsheet-to-business-tool',
  'guides/using-ai-safely': 'guide-using-ai-safely'
} as const;

/** False for an empty address and for the grey placeholder. */
export const hasSharePicture = (url: string | undefined): url is string => Boolean(url?.trim()) && !url?.includes('placehold.co');

export function sharePicture(slug: string, locale = 'en') {
  const name = names[slug as keyof typeof names] ?? names[''];
  return `/og/${name}-${locale === 'id' ? 'id' : 'en'}.jpg`;
}

export const ownSharePicture = (slug: string) => Object.hasOwn(names, slug);
