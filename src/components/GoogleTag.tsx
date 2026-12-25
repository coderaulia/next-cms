'use client';

import { useEffect, useState } from 'react';

import type { TrackingSettings } from '@/features/cms/types';
import { CONTACT_SENT_EVENT } from '@/lib/analyticsClient';
import { defineCopy, useCopy } from '@/i18n/pageCopy';

import './google-tag.css';

const CHOICE_KEY = 'cms.google.consent';
const ASK_AGAIN_EVENT = 'cms:cookie-choice';

type Choice = 'granted' | 'denied';
type GoogleWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const copy = defineCopy({
  en: {
    label: 'Cookies',
    text: 'May Google set cookies here? They show us which ads and pages bring people to us. The site works the same if you say no.',
    yes: 'Allow',
    no: 'No thanks',
    change: 'Change my cookie choice'
  },
  id: {
    label: 'Cookie',
    text: 'Boleh Google memasang cookie di sini? Dari situ kami tahu iklan dan halaman mana yang membawa pengunjung. Situs tetap berjalan sama kalau ka Anda menolak.',
    yes: 'Boleh',
    no: 'Tidak',
    change: 'Ubah pilihan cookie'
  }
});

const consent = (choice: Choice) => ({
  ad_storage: choice,
  ad_user_data: choice,
  ad_personalization: choice,
  analytics_storage: choice
});

function readChoice(): Choice | null {
  const saved = window.localStorage.getItem(CHOICE_KEY);
  return saved === 'granted' || saved === 'denied' ? saved : null;
}

/** Google reads the arguments object itself, so this must stay a plain function. */
function startGoogle(ids: string[], nonce: string | undefined, choice: Choice) {
  const page = window as GoogleWindow;
  if (page.gtag) return;
  page.dataLayer = page.dataLayer ?? [];
  page.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    page.dataLayer?.push(arguments);
  };
  page.gtag('consent', 'default', consent(choice));
  page.gtag('set', 'ads_data_redaction', true);
  page.gtag('set', 'url_passthrough', true);
  page.gtag('js', new Date());
  for (const id of ids) page.gtag('config', id);

  const script = document.createElement('script');
  script.async = true;
  script.nonce = nonce ?? '';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`;
  document.head.append(script);
}

type GoogleTagProps = { tracking: TrackingSettings; nonce?: string };

/**
 * Loads Google's tag for Google Ads and Analytics, and reports the two things that count as a lead: a click that opens
 * WhatsApp and a sent contact form. Cookies stay off until the visitor allows them.
 */
export function GoogleTag({ tracking, nonce }: GoogleTagProps) {
  const { googleAdsId, googleAnalyticsId, googleAdsWhatsappLabel, googleAdsFormLabel } = tracking;
  const t = useCopy(copy);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    startGoogle([googleAdsId, googleAnalyticsId].filter(Boolean), nonce, choice ?? 'denied');
    setAsking(!choice);

    const askAgain = () => setAsking(true);
    window.addEventListener(ASK_AGAIN_EVENT, askAgain);
    return () => window.removeEventListener(ASK_AGAIN_EVENT, askAgain);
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

  if (!asking) return null;

  const answer = (choice: Choice) => {
    window.localStorage.setItem(CHOICE_KEY, choice);
    (window as GoogleWindow).gtag?.('consent', 'update', consent(choice));
    setAsking(false);
  };

  return (
    <section className="b-card g-ask" data-tone="white" aria-label={t.label}>
      <p>{t.text}</p>
      <div className="b-btns">
        <button type="button" className="b-btn b-btn--sm" onClick={() => answer('granted')}>
          {t.yes}
        </button>
        <button type="button" className="b-btn b-btn--sm b-btn--line" onClick={() => answer('denied')}>
          {t.no}
        </button>
      </div>
    </section>
  );
}

/** Opens the cookie question again, for the privacy page. */
export function CookieChoiceButton() {
  const t = useCopy(copy);
  return (
    <button type="button" className="b-btn b-btn--sm" onClick={() => window.dispatchEvent(new Event(ASK_AGAIN_EVENT))}>
      {t.change}
    </button>
  );
}
