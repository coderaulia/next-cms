/**
 * The same as "Update website texts" in the admin (Data & Backup), for the command line.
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

import { getDefaultContent } from '../src/features/cms/defaultContent';
import { backupSiteCopy, planSiteCopy, readSiteCopyBackup } from '../src/features/cms/siteCopy';
import { isDatabaseMode, loadCmsStoreModules } from '../src/features/cms/storeAdapter';

async function main() {
  const args = process.argv.slice(2);
  const restoreFile = args.includes('--restore') ? args[args.indexOf('--restore') + 1] : null;
  if (args.includes('--restore') && !restoreFile) throw new Error('Give the backup file after --restore.');
  const write = args.includes('--apply') || Boolean(restoreFile);

  if (!isDatabaseMode()) throw new Error('DATABASE_URL is not set, so there is no database to update.');
  const { contentStore } = await loadCmsStoreModules();
  const [pages, settings] = await Promise.all([contentStore.getPages(), contentStore.getSettings()]);
  const live = { pages, navigation: settings.navigation };

  const shipped = getDefaultContent();
  const source = restoreFile
    ? readSiteCopyBackup(JSON.parse(await readFile(restoreFile, 'utf8')), settings)
    : { pages: shipped.pages, navigation: shipped.settings.navigation };
  if (!source) throw new Error(`${restoreFile} is not a valid text backup.`);

  const plan = planSiteCopy(live, source);
  for (const change of plan.changes) {
    console.log(`${change.key}: ${change.texts.length} texts, ${change.other} other settings`);
  }
  if (!plan.changes.length) {
    console.log('Everything is already up to date.');
    return;
  }
  if (!write) {
    console.log('\nNothing was written. Run again with --apply to save these changes.');
    return;
  }

  const backupDir = path.join(process.cwd(), 'backups');
  await mkdir(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `site-copy-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backupFile, JSON.stringify(backupSiteCopy(live), null, 2));
  console.log(`\nCurrent texts saved to ${backupFile}`);

  for (const page of plan.pages) {
    await contentStore.upsertPage({ ...page, updatedAt: new Date().toISOString() });
  }
  if (plan.navigation) await contentStore.updateSettings({ ...settings, navigation: plan.navigation });
  console.log('Done. Redeploy the site, or save any page in the admin, to refresh the cached pages.');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
