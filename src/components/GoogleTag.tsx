'use client';

import { useEffect } from 'react';

import type { TrackingSettings } from '@/features/cms/types';
import type { Consent } from '@/features/privacy/consent';
import { CONTACT_SENT_EVENT } from '@/lib/analyticsClient';
import { currentConsent, onConsentChange } from '@/lib/consentClient';

type GoogleWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

/** Google reads the arguments object itself, so this must stay a plain function. */
function startGoogle(ids: string[], nonce: string | undefined, { statistics, marketing }: Consent) {
  const page = window as GoogleWindow;
  page.dataLayer = page.dataLayer ?? [];
  page.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    page.dataLayer?.push(arguments);
  };
  const ads = marketing ? 'granted' : 'denied';
  page.gtag('consent', 'default', {
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    analytics_storage: statistics ? 'granted' : 'denied'
  });
  page.gtag('set', 'ads_data_redaction', true);
  page.gtag('js', new Date());
  for (const id of ids) page.gtag('config', id);

  const script = document.createElement('script');
  script.async = true;
  script.nonce = nonce ?? '';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`;
  document.head.append(script);
}

/** Google sets its cookies on the whole domain, so they have to be removed there too. */
function removeGoogleCookies() {
  const domains = ['', `; domain=${window.location.hostname}`, `; domain=.${window.location.hostname}`];
  for (const name of document.cookie.split('; ').map((part) => part.split('=')[0])) {
    if (!/^_(ga|gid|gat|gcl|gac)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

type GoogleTagProps = { tracking: TrackingSettings; nonce?: string };

/**
 * Loads Google's tag, and reports the two things that count as a lead: a click that opens WhatsApp and a sent contact
 * form. Nothing reaches Google before the visitor allows it: Analytics needs statistics, Ads needs marketing.
 */
export function GoogleTag({ tracking, nonce }: GoogleTagProps) {
  const { googleAdsId, googleAnalyticsId, googleAdsWhatsappLabel, googleAdsFormLabel } = tracking;

  useEffect(() => {
    const start = () => {
      const consent = currentConsent();
      const ids = [consent?.marketing && googleAdsId, consent?.statistics && googleAnalyticsId].filter((id) => typeof id === 'string' && id !== '') as string[];
      if (consent && ids.length) startGoogle(ids, nonce, consent);
      else removeGoogleCookies();
    };
    if (!(window as GoogleWindow).gtag) start();
    return onConsentChange(() => {
      if (!(window as GoogleWindow).gtag) return start();
      // A loaded script cannot be taken back, so a changed answer starts from a fresh page.
      removeGoogleCookies();
      window.location.reload();
    });
  }, [googleAdsId, googleAnalyticsId, nonce]);

  useEffect(() => {
    const report = (method: 'whatsapp' | 'form', label: string) => {
      const { gtag } = window as GoogleWindow;
      if (googleAnalyticsId) gtag?.('event', 'generate_lead', { method, send_to: googleAnalyticsId });
      if (googleAdsId && label) gtag?.('event', 'conversion', { send_to: `${googleAdsId}/${label}` });
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && /(^|\.)(wa\.me|whatsapp\.com)$/.test(link.hostname)) report('whatsapp', googleAdsWhatsappLabel);
    };
    const onForm = () => report('form', googleAdsFormLabel);

    document.addEventListener('click', onClick);
    window.addEventListener(CONTACT_SENT_EVENT, onForm);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener(CONTACT_SENT_EVENT, onForm);
    };
  }, [googleAdsId, googleAnalyticsId, googleAdsWhatsappLabel, googleAdsFormLabel]);

  return null;
}
