import { describe, expect, it } from 'vitest';

import { normalizeRedirectSource, normalizeRedirectTarget, repairRedirectTarget } from '@/features/cms/redirectPaths';

describe('redirect paths', () => {
  it('keeps full addresses and cleans up paths', () => {
    expect(normalizeRedirectTarget(' https://example.com/new?a=1 ')).toBe('https://example.com/new?a=1');
    expect(normalizeRedirectTarget('new-page')).toBe('/new-page');
    expect(normalizeRedirectTarget('//evil.example')).toBe('/evil.example');
    expect(normalizeRedirectTarget('javascript:alert(1)')).toBeNull();
    expect(normalizeRedirectTarget('https://')).toBeNull();
  });

  it('reduces the source to a path', () => {
    expect(normalizeRedirectSource('old/')).toBe('/old');
    expect(normalizeRedirectSource('https://example.com/old')).toBe('/old');
  });

  it('repairs full addresses stored with a slash in front', () => {
    expect(repairRedirectTarget('/https://example.com/new')).toBe('https://example.com/new');
    expect(repairRedirectTarget('/new')).toBe('/new');
  });
});
