import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { getTemplateMetadata } from '@/components/templates/registry';
import { spotlightClip, spotlightDesigns, spotlightFor, websiteDesigns } from '@/config/spotlight';

const inPublic = (path: string) => existsSync(join(process.cwd(), 'public', path));

describe('template spotlight', () => {
  it('features different templates that exist, each with a picture and a clip', () => {
    expect(new Set(spotlightDesigns.map((design) => design.slug)).size).toBe(5);
    expect(new Set(websiteDesigns.map((design) => design.slug)).size).toBe(7);
    for (const design of websiteDesigns) {
      expect(getTemplateMetadata(design.slug)?.previewImage).toBe(design.image);
      expect(inPublic(design.image)).toBe(true);
      expect(inPublic(spotlightClip(design.slug))).toBe(true);
    }
  });

  it('keeps showing the same design for the same post', () => {
    expect(spotlightFor('post-1')).toBe(spotlightFor('post-1'));
    expect(spotlightFor('')).toBe(spotlightDesigns[0]);
  });
});
