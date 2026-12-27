/**
 * What a visitor allows. The answer is kept in one cookie that the server sets and checks itself, so nothing is
 * recorded for someone who said no or has not answered yet.
 */

/**
 * The day the privacy pages last changed. Every visitor is asked again after it changes, so change it when we start
 * to collect something else or use data for something new, not for a corrected typo.
 */
export const policyVersion = '2026-12-28';

export const consentCookie = 'vanaila_consent';
export const consentDays = 365;

export type Consent = {
  /** Pages viewed, clicks, device, language and time on a page. */
  statistics: boolean;
  /** Which ad or link someone came from, linked to their own message or order; Google Ads and the Meta Pixel. */
  marketing: boolean;
  /** Random, and only given to someone who allows something. */
  visitorId: string | null;
};

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const isUuid = (value: unknown): value is string => typeof value === 'string' && uuid.test(value);

export const writeConsent = ({ statistics, marketing, visitorId }: Consent) =>
  [policyVersion, Number(statistics), Number(marketing), visitorId ?? ''].join('.');

/** Null when there is no answer to the current questions. */
export function readConsent(cookie: string | undefined | null): Consent | null {
  const [version, statistics, marketing, id] = (cookie ?? '').split('.');
  if (version !== policyVersion || !/^[01]$/.test(statistics ?? '') || !/^[01]$/.test(marketing ?? '')) return null;
  const allowed = isUuid(id);
  return { statistics: allowed && statistics === '1', marketing: allowed && marketing === '1', visitorId: allowed ? id : null };
}

/** The visitor behind a cookie of an earlier version: their data still has to go when they now say no. */
export function visitorIn(cookie: string | undefined | null) {
  const id = (cookie ?? '').split('.')[3];
  return isUuid(id) ? id : null;
}
