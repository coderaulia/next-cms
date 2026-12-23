import { describe, expect, it } from 'vitest';

import { withNewServices } from '@/config/site-profile';
import { validateContactSubmission } from '@/features/cms/validators';

const old = { href: '/website-development', label: 'Website Development' };

describe('services added after the CMS was filled', () => {
  it('adds a missing service to the end', () => {
    expect(withNewServices([old]).map((link) => link.href)).toEqual(['/website-development', '/ai-for-business']);
  });

  it('leaves a service alone when the CMS already lists it, even switched off', () => {
    const links = [{ href: '/ai-for-business', label: 'Our AI', enabled: false }, old];
    expect(withNewServices(links)).toEqual(links);
  });

  it('accepts it in the contact form', () => {
    const payload = { name: 'Rina', email: 'rina@example.com', serviceCategory: 'AI for Business', projectOverview: 'Draft our weekly reports.' };
    expect(validateContactSubmission(payload)?.serviceCategory).toBe('AI for Business');
  });
});
