'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { CONTACT_SENT_EVENT } from '@/lib/analyticsClient';
import { currentConsent, onConsentChange } from '@/lib/consentClient';
import { ACCOUNT_CREATED_EVENT, opensWhatsApp, removeCookies } from '@/lib/tagClient';

type Pixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Pixel;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};
type MetaWindow = Window & { fbq?: Pixel; _fbq?: Pixel };

const metaCookies = /^_fb[pc]$/;

function startMeta(id: string, nonce: string | undefined) {
  const pixel = ((...args: unknown[]) => {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue.push(args);
  }) as Pixel;
  Object.assign(pixel, { queue: [], push: pixel, loaded: true, version: '2.0', disablePushState: true });
  Object.assign(window as MetaWindow, { fbq: pixel, _fbq: pixel });
  // Without this Meta also records every button and field name on its own. We only send what the privacy pages name.
  pixel('set', 'autoConfig', false, id);
  pixel('init', id);

  const script = document.createElement('script');
  script.async = true;
  script.nonce = nonce ?? '';
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
}

/**
 * Loads the Meta Pixel once the visitor allows marketing, and reports the pages they open and the three things that
 * count as a lead: a click that opens WhatsApp, a sent contact form and a new account for wedding invitations.
 */
export function MetaPixel({ id, nonce }: { id: string; nonce?: string }) {
  const pathname = usePathname();
  const counted = useRef('');

  useEffect(() => {
    const view = () => {
      const { fbq } = window as MetaWindow;
      if (!fbq || counted.current === pathname) return;
      counted.current = pathname;
      fbq('track', 'PageView');
    };
    const start = () => {
      // The link for a new password holds a secret, and Meta reads the whole address.
      if (window.location.hash.startsWith('#reset=')) return;
      if (currentConsent()?.marketing) startMeta(id, nonce);
      else removeCookies(metaCookies);
    };
    if (!(window as MetaWindow).fbq) start();
    view();
    return onConsentChange(() => {
      if ((window as MetaWindow).fbq) {
        if (currentConsent()?.marketing) return;
        // A loaded script cannot be taken back, so a withdrawn permission starts from a fresh page.
        removeCookies(metaCookies);
        return window.location.reload();
      }
      start();
      view();
    });
  }, [id, nonce, pathname]);

  useEffect(() => {
    const report = (event: string) => (window as MetaWindow).fbq?.('track', event);
    const onClick = (event: MouseEvent) => {
      if (opensWhatsApp(event)) report('Contact');
    };
    const onForm = () => report('Lead');
    const onAccount = () => report('CompleteRegistration');

    document.addEventListener('click', onClick);
    window.addEventListener(CONTACT_SENT_EVENT, onForm);
    window.addEventListener(ACCOUNT_CREATED_EVENT, onAccount);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener(CONTACT_SENT_EVENT, onForm);
      window.removeEventListener(ACCOUNT_CREATED_EVENT, onAccount);
    };
  }, []);

  return null;
}
