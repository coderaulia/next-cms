'use client';

import { consentCookie, readConsent, type Consent } from '@/features/privacy/consent';
import { csrfFetch } from '@/lib/clientCsrf';

const CHANGED = 'cms:consent-changed';
const ASK = 'cms:cookie-choice';

export function currentConsent(): Consent | null {
  const value = document.cookie.split('; ').find((part) => part.startsWith(`${consentCookie}=`));
  return readConsent(value?.slice(consentCookie.length + 1));
}

export async function saveConsent(choice: { statistics: boolean; marketing: boolean }, locale: string) {
  const response = await csrfFetch('/api/consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...choice, locale })
  }).catch(() => null);
  if (!response?.ok) return false;
  window.dispatchEvent(new Event(CHANGED));
  return true;
}

const listenTo = (name: string) => (listener: () => void) => {
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
};
export const onConsentChange = listenTo(CHANGED);
export const onAskAgain = listenTo(ASK);
export const askAgain = () => window.dispatchEvent(new Event(ASK));
