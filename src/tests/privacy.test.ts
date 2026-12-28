import { describe, expect, it } from 'vitest';

import { POST as trackEvent } from '@/app/api/analytics/event/route';
import { POST as trackPage } from '@/app/api/analytics/page-view/route';
import { cookiePolicyCopy } from '@/content/legal/cookies';
import { dataCollectionCopy } from '@/content/legal/dataCollection';
import { dataRequestsCopy } from '@/content/legal/dataRequests';
import { privacyCopy } from '@/content/legal/privacy';
import { termsCopy } from '@/content/legal/terms';
import { readTracking } from '@/features/cms/analyticsRequest';
import { consentCookie, policyVersion, readConsent, visitorIn, writeConsent } from '@/features/privacy/consent';
import { validateRegistration } from '@/features/invitations/validators';

const visitorId = '3f0c1b2a-1111-4222-8333-444455556666';
const visit = (cookie: string, body: object = {}) =>
  new Request('http://localhost:3000/api/analytics/page-view', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie: `${consentCookie}=${cookie}` } : {}) },
    body: JSON.stringify({ path: '/about', sessionId: 's', ...body })
  });

describe('the cookie answer', () => {
  it('survives the cookie', () => {
    const consent = { statistics: true, marketing: false, visitorId };
    expect(readConsent(writeConsent(consent))).toEqual(consent);
  });

  it('gives no number to someone who says no', () => {
    const cookie = writeConsent({ statistics: false, marketing: false, visitorId: null });
    expect(cookie).toBe(`${policyVersion}.0.0.`);
    expect(readConsent(cookie)).toEqual({ statistics: false, marketing: false, visitorId: null });
  });

  it('is asked again after the policy changed, but still names whose data must go', () => {
    const old = `2020-01-01.1.1.${visitorId}`;
    expect(readConsent(old)).toBeNull();
    expect(visitorIn(old)).toBe(visitorId);
  });

  it.each(['', 'yes', `${policyVersion}.1`, `${policyVersion}.2.1.${visitorId}`])('refuses %j', (cookie) => {
    expect(readConsent(cookie)).toBeNull();
  });

  it('allows nothing without a proper visitor number', () => {
    expect(readConsent(`${policyVersion}.1.1.me`)).toEqual({ statistics: false, marketing: false, visitorId: null });
  });
});

describe('tracking', () => {
  it.each([['no answer', ''], ['a no', `${policyVersion}.0.0.`], ['marketing only', `${policyVersion}.0.1.${visitorId}`]])(
    'records nothing after %s',
    async (_, cookie) => {
      expect(await readTracking(visit(cookie))).toBeNull();
      expect((await trackPage(visit(cookie))).status).toBe(204);
      expect((await trackEvent(visit(cookie, { eventType: 'cta_click' }))).status).toBe(204);
    }
  );

  it('takes the visitor from the cookie and keeps ad clicks only with marketing', async () => {
    const body = { visitorId: 'someone-else', details: { click: 'gclid=abc', language: 'id-ID', other: 'x' } };
    const statistics = await readTracking(visit(`${policyVersion}.1.0.${visitorId}`, body));
    expect(statistics?.row.visitorId).toBe(visitorId);
    expect(statistics?.row.details).toEqual({ language: 'id-ID', country: 'other' });
    const both = await readTracking(visit(`${policyVersion}.1.1.${visitorId}`, body));
    expect(both?.row.details.click).toBe('gclid=abc');
  });
});

describe('registration', () => {
  const form = { name: 'Rina', email: 'rina@example.com', phone: '081234567890', password: 'rahasia123' };
  it('needs the terms to be accepted', () => {
    expect(validateRegistration(form)).toBeNull();
    expect(validateRegistration({ ...form, agree: 'true' })).toBeNull();
    expect(validateRegistration({ ...form, agree: true })).not.toHaveProperty('agree');
  });
});

describe('legal pages', () => {
  const facts = { companyName: 'Vanaila', email: 'a@b.c', address: 'Bogor' };
  it.each(Object.entries({ privacyCopy, cookiePolicyCopy, dataCollectionCopy, dataRequestsCopy, termsCopy }))(
    '%s has the same parts in both languages, with and without Google and Meta',
    (_, copy) => {
      for (const google of [true, false]) {
        const [en, id] = [copy.en, copy.id].map((page) => page.sections({ ...facts, google, meta: !google }));
        expect(id).toHaveLength(en.length);
        expect(new Set(id.map(({ heading }) => heading)).size).toBe(id.length);
      }
    }
  );
});
