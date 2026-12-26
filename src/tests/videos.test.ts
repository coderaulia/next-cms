import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { demoVideos, ownVideos, videoCover, videoFile, videoSamples, videosCopy, type VideoSlug } from '@/config/videos';

describe('sample videos', () => {
  it.each(Object.keys(videoSamples) as VideoSlug[])('%s has a video and a cover', (slug) => {
    for (const file of [videoFile(slug), videoCover(slug)]) expect(existsSync(join(process.cwd(), 'public', file))).toBe(true);
  });

  it('labels every brand that is not ours as a demo', () => {
    expect(demoVideos.every((slug) => videoSamples[slug].brand !== 'Vanaila')).toBe(true);
    expect(ownVideos.every((slug) => videoSamples[slug].brand === 'Vanaila')).toBe(true);
  });

  it('says the right number of our own videos', () => {
    expect(ownVideos).toHaveLength(10);
    expect(videosCopy.en.heading).toContain('Ten');
    expect(videosCopy.id.heading).toContain('Sepuluh');
  });
});
