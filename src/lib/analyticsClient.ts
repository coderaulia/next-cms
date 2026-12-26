'use client';

import { currentConsent } from '@/lib/consentClient';

const SESSION_ID_KEY = 'cms.analytics.sessionId';
const TRACKED_PATH_PREFIX = 'cms.analytics.tracked.';
/** Tells the page that a contact form was sent, so Google's tag can count it. */
export const CONTACT_SENT_EVENT = 'cms:contact-sent';

/** Nothing below may read or store anything for a visitor who has not allowed statistics. */
export const mayTrack = () => currentConsent()?.statistics === true;

function sessionId() {
  const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
  if (existing) return existing;
  const next = crypto.randomUUID();
  window.sessionStorage.setItem(SESSION_ID_KEY, next);
  return next;
}

// The address someone arrived with. They may answer the cookie question a few pages later, when it is gone.
let arrivedWith = typeof window === 'undefined' ? '' : window.location.search;
const clickIds = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'msclkid'];

function buildAnalyticsPayload(path: string) {
  const here = new URLSearchParams(window.location.search);
  const params = here.has('utm_source') || here.has('utm_campaign') ? here : new URLSearchParams(arrivedWith);
  const click = clickIds.find((name) => params.get(name));
  return {
    path,
    referrer: document.referrer || '',
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
    sessionId: sessionId(),
    details: {
      content: params.get('utm_content') || '',
      term: params.get('utm_term') || '',
      click: click && currentConsent()?.marketing ? `${click}=${params.get(click)}` : '',
      language: navigator.language || '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      screen: `${window.screen.width}x${window.screen.height}`
    }
  };
}

function send(address: string, payload: object) {
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon?.(address, new Blob([body], { type: 'application/json' }))) return;
  void fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
}

/** Counts a page once per visit. Returns the id of the view, for the time spent on it. */
export function trackPageView(path: string) {
  const key = `${TRACKED_PATH_PREFIX}${path}`;
  if (!mayTrack() || window.sessionStorage.getItem(key)) return null;
  const view = crypto.randomUUID();
  send('/api/analytics/page-view', { ...buildAnalyticsPayload(path), view });
  window.sessionStorage.setItem(key, '1');
  // A campaign belongs to the first page of the visit only.
  arrivedWith = '';
  return view;
}

export function trackTimeOnPage(view: string, seconds: number, scroll: number) {
  if (mayTrack()) send('/api/analytics/leave', { view, seconds, scroll });
}

/** Removes what earlier permissions, and the site before it asked for permission, left in this browser. */
export function forgetAnalytics() {
  window.localStorage.removeItem('cms.analytics.visitorId');
  window.localStorage.removeItem('cms.google.consent');
  if (mayTrack()) return;
  for (const key of Object.keys(window.sessionStorage)) {
    if (key.startsWith('cms.analytics.')) window.sessionStorage.removeItem(key);
  }
}

export async function trackClientAnalyticsEvent(eventType: 'cta_click' | 'contact_submit', label: string, path?: string) {
  if (eventType === 'contact_submit') window.dispatchEvent(new Event(CONTACT_SENT_EVENT));
  if (!mayTrack()) return;
  send('/api/analytics/event', { ...buildAnalyticsPayload(path || window.location.pathname || '/'), eventType, label });
}
