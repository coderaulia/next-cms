import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { getAllTemplateMetadata } from '@/components/templates/registry';
import { appDesigns, appScreen, heroApps } from '@/config/app-designs';

const inPublic = (path: string) => existsSync(join(process.cwd(), 'public', path));

describe('app designs', () => {
  it('shows every mobile app template on the mobile app page, with its pictures', () => {
    const templates = getAllTemplateMetadata().filter((template) => template.group === 'Mobile apps');
    expect(appDesigns.map((design) => design.slug).sort()).toEqual(templates.map((template) => template.slug).sort());
    for (const design of appDesigns) {
      expect(inPublic(`/templates-static/${design.slug}.html`)).toBe(true);
      expect(inPublic(`/templates-static/previews/${design.slug}.jpg`)).toBe(true);
      for (const screen of [1, 2, 3] as const) expect(inPublic(appScreen(design.slug, screen))).toBe(true);
    }
    expect(heroApps.every((slug) => appDesigns.some((design) => design.slug === slug))).toBe(true);
  });
});
