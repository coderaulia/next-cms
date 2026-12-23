import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

import type { CmsContent, LandingPage, PageId, SiteSettings } from './types';
import { isValidPageId, validateLandingPage, validateSiteSettings } from './validators';

/**
 * Brings the page texts, plans and menu links of an existing site in line with another set of texts:
 * the ones shipped with the code (data/default-content.json) or a backup.
 * Addresses, publishing state, contact details, posts, projects and media are left alone.
 */
type Navigation = SiteSettings['navigation'];
type Pages = CmsContent['pages'];

export type SiteCopy = { pages: Partial<Pages>; navigation: Navigation };
export type SiteCopyBackup = SiteCopy & { kind: 'site-copy'; savedAt: string };
export type SiteCopyKey = PageId | 'navigation';
/** `before` is null for something new, `after` is null for something that goes away. */
export type TextChange = { where: string; before: string | null; after: string | null };
export type SiteCopyChange = {
  key: SiteCopyKey;
  title: string;
  texts: TextChange[];
  /** Changes with no words to show: links, pictures, colours, order. */
  other: number;
};

const menus = ['headerLinks', 'footerNavigatorLinks', 'footerServiceLinks'] as const;

// Through JSON first: the database may drop empty fields and reorder keys.
const plain = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown;
const same = (a: unknown, b: unknown) => isDeepStrictEqual(plain(a), plain(b));

function withCopy(live: LandingPage, source: LandingPage): LandingPage {
  return {
    ...live,
    title: source.title,
    sections: source.sections,
    homeBlocks: source.homeBlocks,
    seo: { ...live.seo, metaTitle: source.seo.metaTitle, metaDescription: source.seo.metaDescription }
  };
}

function withMenus(live: Navigation, source: Navigation): Navigation {
  return {
    ...live,
    headerLinks: source.headerLinks,
    footerNavigatorLinks: source.footerNavigatorLinks,
    footerServiceLinks: source.footerServiceLinks
  };
}

const wordFields: Record<string, string> = {
  title: 'title',
  heading: 'heading',
  body: 'text',
  text: 'text',
  description: 'description',
  label: 'label',
  ctaLabel: 'button or intro',
  mediaAlt: 'price or picture text',
  metaTitle: 'search title',
  metaDescription: 'search description'
};
const quietField = /^(id|number|theme|layout|enabled|type|updatedAt|.*(href|image|icon|color|background))$/i;

/** Every value with the path that leads to it. List items go by their id or address, so a new one does not shift the rest. */
function leaves(value: unknown, path: string[], out: Map<string, { path: string[]; value: string }>) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const entry = item as { id?: string; href?: string; type?: string } | null;
      leaves(item, [...path, String(entry?.id ?? entry?.href ?? entry?.type ?? index + 1)], out);
    });
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) leaves(item, [...path, key], out);
  } else if (value !== null && value !== undefined && value !== '') {
    out.set(path.join('\n'), { path, value: String(value) });
  }
  return out;
}

function describe(before: unknown, after: unknown) {
  const old = leaves(before, [], new Map());
  const next = leaves(after, [], new Map());
  const texts: TextChange[] = [];
  let other = 0;
  for (const key of new Set([...old.keys(), ...next.keys()])) {
    const a = old.get(key);
    const b = next.get(key);
    if (a?.value === b?.value) continue;
    const path = (b ?? a)!.path;
    if (path.some((part) => part === 'theme') || quietField.test(path[path.length - 1])) {
      other += 1;
      continue;
    }
    const where = path
      .filter((part) => !['sections', 'homeBlocks', 'items', 'seo', ...menus].includes(part))
      .map((part) => wordFields[part] ?? part)
      .join(': ');
    texts.push({ where, before: a?.value ?? null, after: b?.value ?? null });
  }
  // Something differs, or this would not be listed: the order.
  if (!texts.length && !other) other = 1;
  return { texts, other };
}

const copyOf = (page: LandingPage) => ({
  title: page.title,
  sections: page.sections,
  homeBlocks: page.homeBlocks,
  seo: { metaTitle: page.seo.metaTitle, metaDescription: page.seo.metaDescription }
});
const menusOf = (navigation: Navigation) => Object.fromEntries(menus.map((menu) => [menu, navigation[menu]]));

export function planSiteCopy(live: SiteCopy, source: SiteCopy) {
  const pages: LandingPage[] = [];
  const changes: SiteCopyChange[] = [];
  for (const [id, page] of Object.entries(source.pages) as Array<[PageId, LandingPage]>) {
    const current = live.pages[id];
    if (!current || same(copyOf(current), copyOf(page))) continue;
    pages.push(withCopy(current, page));
    changes.push({ key: id, title: current.navLabel || current.title, ...describe(copyOf(current), copyOf(page)) });
  }
  const menusChanged = !same(menusOf(live.navigation), menusOf(source.navigation));
  if (menusChanged) {
    changes.push({ key: 'navigation', title: 'Menu and footer links', ...describe(menusOf(live.navigation), menusOf(source.navigation)) });
  }
  return { pages, navigation: menusChanged ? withMenus(live.navigation, source.navigation) : null, changes };
}

/** Changes when someone edits the site between looking at the preview and applying it. */
export function siteCopyFingerprint(live: SiteCopy) {
  const pages = Object.entries(live.pages).map(([id, page]) => [id, copyOf(page as LandingPage)]);
  return createHash('sha256').update(JSON.stringify([pages, menusOf(live.navigation)])).digest('hex');
}

export function backupSiteCopy(live: SiteCopy, savedAt = new Date().toISOString()): SiteCopyBackup {
  return { kind: 'site-copy', savedAt, pages: live.pages, navigation: live.navigation };
}

/** Reads a backup file; null when it is not one, or when anything in it is not valid. */
export function readSiteCopyBackup(value: unknown, settings: SiteSettings): SiteCopy | null {
  const file = value as Partial<SiteCopyBackup> | null;
  if (!file || typeof file !== 'object' || !file.pages || typeof file.pages !== 'object' || !file.navigation) return null;
  const pages: Partial<Pages> = {};
  for (const candidate of Object.values(file.pages) as Array<LandingPage | null>) {
    // Older databases still hold retired pages. They are in the backup, but this never changes them.
    if (candidate?.id && !isValidPageId(candidate.id)) continue;
    const page = validateLandingPage(candidate);
    // The validator fills gaps, so a page without a title or content would come back as an empty one.
    if (!page?.title || !(page.sections.length || page.homeBlocks?.length)) return null;
    pages[page.id] = page;
  }
  const checked = validateSiteSettings({ ...settings, navigation: { ...settings.navigation, ...file.navigation } });
  return checked && Object.keys(pages).length ? { pages, navigation: checked.navigation } : null;
}
