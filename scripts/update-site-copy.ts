/**
 * Brings the page texts, prices and menu links of an existing site in line with data/default-content.json.
 * Contact details, posts, projects, media and all other settings are left alone.
 *
 *   npx tsx scripts/update-site-copy.ts                    shows what would change
 *   npx tsx scripts/update-site-copy.ts --apply            writes it, after saving the current texts to a backup file
 *   npx tsx scripts/update-site-copy.ts --restore <file>   puts a backup back
 */
import 'dotenv/config';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { isDatabaseMode, loadCmsStoreModules } from '../src/features/cms/storeAdapter';
import type { CmsContent, LandingPage, PageId, SiteSettings } from '../src/features/cms/types';

type Copy = { pages: Record<string, LandingPage>; navigation: SiteSettings['navigation'] };

// Through JSON first: the database may drop empty fields and reorder keys.
const plain = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown;
const same = (a: unknown, b: unknown) => isDeepStrictEqual(plain(a), plain(b));

async function main() {
  const args = process.argv.slice(2);
  const restoreFile = args.includes('--restore') ? args[args.indexOf('--restore') + 1] : null;
  if (args.includes('--restore') && !restoreFile) throw new Error('Give the backup file after --restore.');
  const write = args.includes('--apply') || Boolean(restoreFile);

  if (!isDatabaseMode()) throw new Error('DATABASE_URL is not set, so there is no database to update.');
  const { contentStore } = await loadCmsStoreModules();
  const [livePages, liveSettings] = await Promise.all([contentStore.getPages(), contentStore.getSettings()]);

  let next: Copy;
  if (restoreFile) {
    next = JSON.parse(await readFile(restoreFile, 'utf8')) as Copy;
  } else {
    const source = JSON.parse(
      await readFile(path.join(process.cwd(), 'data', 'default-content.json'), 'utf8')
    ) as CmsContent;
    const { headerLinks, footerNavigatorLinks, footerServiceLinks } = source.settings.navigation;
    next = {
      pages: {},
      navigation: { ...liveSettings.navigation, headerLinks, footerNavigatorLinks, footerServiceLinks }
    };
    for (const [id, page] of Object.entries(source.pages)) {
      const live = livePages[id as PageId];
      if (!live) {
        console.log(`page ${id}: not in the database, skipped`);
        continue;
      }
      next.pages[id] = {
        ...live,
        title: page.title,
        sections: page.sections,
        homeBlocks: page.homeBlocks,
        seo: { ...live.seo, metaTitle: page.seo.metaTitle, metaDescription: page.seo.metaDescription }
      };
    }
  }

  const changedPages = Object.values(next.pages).filter((page) => {
    const live = livePages[page.id];
    return !live || !same({ ...live, updatedAt: '' }, { ...page, updatedAt: '' });
  });
  const menusChanged = !same(liveSettings.navigation, next.navigation);

  for (const page of changedPages) {
    console.log(`page ${page.id}: "${livePages[page.id]?.title ?? ''}" -> "${page.title}"`);
  }
  if (menusChanged) console.log('menu and footer links: changed');
  if (!changedPages.length && !menusChanged) {
    console.log('Everything is already up to date.');
    return;
  }
  if (!write) {
    console.log('\nNothing was written. Run again with --apply to save these changes.');
    return;
  }

  const backup: Copy = { pages: livePages, navigation: liveSettings.navigation };
  const backupDir = path.join(process.cwd(), 'backups');
  await mkdir(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `site-copy-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backupFile, JSON.stringify(backup, null, 2));
  console.log(`\nCurrent texts saved to ${backupFile}`);

  for (const page of changedPages) {
    await contentStore.upsertPage({ ...page, updatedAt: new Date().toISOString() });
  }
  if (menusChanged) await contentStore.updateSettings({ ...liveSettings, navigation: next.navigation });
  console.log('Done. Redeploy the site, or save any page in the admin, to refresh the cached pages.');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
