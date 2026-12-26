import { describe, expect, it } from 'vitest';

import { withNewServices } from '@/config/site-profile';
import { validateContactSubmission } from '@/features/cms/validators';

const old = { href: '/website-development', label: 'Website Development' };

describe('services added after the CMS was filled', () => {
  it('adds a missing service to the end', () => {
    expect(withNewServices([old]).map((link) => link.href)).toEqual(['/website-development', '/ai-for-business', '/marketing-videos', '/wedding-invitations']);
  });

  it('leaves a service alone when the CMS already lists it, even switched off', () => {
    const links = [{ href: '/ai-for-business', label: 'Our AI', enabled: false }, { href: '/marketing-videos', label: 'Videos' }, { href: '/wedding-invitations', label: 'Invitations' }, old];
    expect(withNewServices(links)).toEqual(links);
  });

  it.each(['AI for Business', 'Marketing Videos'])('accepts %s in the contact form', (serviceCategory) => {
    const payload = { name: 'Rina', email: 'rina@example.com', serviceCategory, projectOverview: 'Draft our weekly reports.' };
    expect(validateContactSubmission(payload)?.serviceCategory).toBe(serviceCategory);
  });
});
