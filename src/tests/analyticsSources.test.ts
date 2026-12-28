import { describe, expect, it } from 'vitest';

import { taggedLink } from '@/components/admin/ShareLinks';
import { isLead, sourceOf } from '@/features/cms/analyticsSources';
import { isTeamDevice } from '@/features/cms/teamDevice';

const site = 'https://vanaila.com';

describe('analytics', () => {
  it('names sources and leaves our own pages out', () => {
    expect(sourceOf(null, 'https://www.google.com/', site)).toBe('Google');
    expect(sourceOf('', 'http://m.facebook.com', site)).toBe('Facebook');
    expect(sourceOf(null, 'https://l.threads.com/', site)).toBe('Threads');
    expect(sourceOf('instagram', `${site}/id`, site)).toBe('Instagram');
    expect(sourceOf(null, 'https://www.vanaila.com/templates', site)).toBeNull();
    expect(sourceOf(null, '', site)).toBe('Direct or unknown');
    expect(sourceOf(null, 'https://notvanaila.com/', site)).toBe('notvanaila.com');
  });

  it('counts chats, forms and invitation starts as leads, not videos', () => {
    expect(isLead('cta_click', 'WhatsApp: About hero')).toBe(true);
    expect(isLead('contact_submit', 'x')).toBe(true);
    expect(isLead('cta_click', 'Invitations start')).toBe(true);
    expect(isLead('cta_click', 'Play video: Copy. Paste. Repeat.')).toBe(false);
  });

  it('tags a link of this website only', () => {
    expect(taggedLink('/id/wedding-invitations', 'instagram', site)).toBe(`${site}/id/wedding-invitations?utm_source=instagram&utm_medium=social&utm_campaign=wedding-invitations`);
    expect(taggedLink('https://www.vanaila.com/id', 'tiktok', site)).toContain('utm_campaign=home');
    expect(taggedLink('https://example.com/x', 'tiktok', site)).toBe('');
  });

  it('knows a browser of the team', () => {
    const from = (cookie: string) => isTeamDevice(new Request(site, { headers: { cookie } }));
    expect(from('a=1; vanaila_team=1')).toBe(true);
    expect(from('not_vanaila_team=1')).toBe(false);
  });
});
