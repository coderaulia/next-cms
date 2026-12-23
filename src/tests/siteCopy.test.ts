import { describe, expect, it } from 'vitest';

import { getDefaultContent } from '@/features/cms/defaultContent';
import { backupSiteCopy, planSiteCopy, readSiteCopyBackup, siteCopyFingerprint, type SiteCopy } from '@/features/cms/siteCopy';

const { pages, settings } = getDefaultContent();
const shipped: SiteCopy = { pages, navigation: settings.navigation };
const websites = 'service-website-development';

/** A site whose database was filled before the landing page plan existed. */
function oldSite(): SiteCopy {
  const old = structuredClone(shipped);
  const page = old.pages[websites]!;
  page.title = 'Old title';
  page.sections = page.sections.filter((section) => section.id !== 'plan-landing');
  page.sections[0].heading = 'Engineering Your Digital Growth';
  page.published = false;
  page.seo.slug = 'websites';
  old.navigation.footerServiceLinks = old.navigation.footerServiceLinks.slice(1);
  return old;
}

describe('updating website texts', () => {
  it('finds nothing to do on an up-to-date site', () => {
    expect(planSiteCopy(structuredClone(shipped), shipped).changes).toEqual([]);
  });

  it('lists old, new and changed texts for the pages that differ', () => {
    const { changes } = planSiteCopy(oldSite(), shipped);
    expect(changes.map((change) => change.key)).toEqual([websites, 'navigation']);
    const [{ texts }] = changes;
    expect(texts).toContainEqual({ where: 'title', before: 'Old title', after: pages[websites].title });
    expect(texts).toContainEqual({
      where: 'hero: heading',
      before: 'Engineering Your Digital Growth',
      after: pages[websites].sections[0].heading
    });
    expect(texts).toContainEqual({ where: 'plan-landing: price or picture text', before: null, after: 'IDR 1.5 million' });
  });

  it('keeps the address and publishing state', () => {
    const [page] = planSiteCopy(oldSite(), shipped).pages;
    expect(page.sections).toEqual(pages[websites].sections);
    expect(page.published).toBe(false);
    expect(page.seo.slug).toBe('websites');
  });

  it('puts everything back from its own backup', () => {
    const old = oldSite();
    // A retired page, as older databases still have.
    Object.assign(old.pages, { flowraze: { ...old.pages.contact, id: 'flowraze', sections: [] } });
    const backup = readSiteCopyBackup(JSON.parse(JSON.stringify(backupSiteCopy(old))), settings);
    expect(backup).not.toBeNull();
    const undo = planSiteCopy(shipped, backup!);
    expect(undo.pages[0].sections).toEqual(old.pages[websites]!.sections);
    expect(undo.navigation?.footerServiceLinks).toEqual(old.navigation.footerServiceLinks);
  });

  it('refuses files that are not a text backup', () => {
    for (const file of [null, 'text', {}, { pages: {}, navigation: settings.navigation }, { pages: { home: { id: 'home' } }, navigation: settings.navigation }]) {
      expect(readSiteCopyBackup(file, settings)).toBeNull();
    }
  });

  it('notices an edit made after the preview', () => {
    expect(siteCopyFingerprint(oldSite())).toBe(siteCopyFingerprint(oldSite()));
    expect(siteCopyFingerprint(oldSite())).not.toBe(siteCopyFingerprint(shipped));
  });
});
