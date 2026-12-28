import { getAdminSession } from '@/features/cms/adminAuth';
import { isUuid, type Consent } from '@/features/privacy/consent';
import { consentOf } from '@/features/privacy/request';
import { visitsFromIndonesia } from '@/i18n/visitorCountry';
import { readJsonWithLimit } from '@/services/requestSecurity';

import { parseUserAgent, type AnalyticsDetails } from './analyticsStore';
import { isTeamDevice } from './teamDevice';

const cap = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function readDetails(value: unknown, consent: Consent, request: Request): AnalyticsDetails {
  const input = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const details: AnalyticsDetails = {
    content: cap(input.content, 256),
    term: cap(input.term, 256),
    click: consent.marketing ? cap(input.click, 512) : '',
    language: cap(input.language, 35),
    timezone: cap(input.timezone, 64),
    screen: cap(input.screen, 12),
    // Only the country is kept, never the address itself.
    country: visitsFromIndonesia(request.headers) ? 'ID' : 'other'
  };
  return Object.fromEntries(Object.entries(details).filter(([, text]) => text)) as AnalyticsDetails;
}

/** What a page may report. Null without the visitor's permission, which is read from the cookie, not from the message. */
export async function readTracking(request: Request) {
  const consent = consentOf(request);
  if (!consent?.statistics || !consent.visitorId) return null;
  const read = await readJsonWithLimit(request, 8 * 1024);
  const body = (read.ok && read.value && typeof read.value === 'object' ? read.value : {}) as Record<string, unknown>;
  const path = cap(body.path, 512);
  const userAgent = request.headers.get('user-agent') ?? 'unknown';
  // A failed check only means the visit counts as someone else's.
  const admin = await getAdminSession(request).catch(() => null);
  return {
    body,
    view: isUuid(body.view) ? body.view : undefined,
    row: {
      path: path.startsWith('/') ? path : '/',
      referrer: cap(body.referrer, 1024),
      utmSource: cap(body.utmSource, 256),
      utmMedium: cap(body.utmMedium, 256),
      utmCampaign: cap(body.utmCampaign, 256),
      visitorId: consent.visitorId,
      sessionId: cap(body.sessionId, 128) || 'unknown',
      userAgent,
      ...parseUserAgent(userAgent),
      isInternal: admin !== null || isTeamDevice(request),
      details: readDetails(body.details, consent, request)
    },
    label: cap(body.label, 120)
  };
}
