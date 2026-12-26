'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { forgetAnalytics, trackClientAnalyticsEvent, trackPageView, trackTimeOnPage } from '@/lib/analyticsClient';
import { onConsentChange } from '@/lib/consentClient';

/** Our own statistics. Everything here waits until the visitor has allowed it (src/lib/analyticsClient.ts). */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const [answers, setAnswers] = useState(0);

  useEffect(() => {
    forgetAnalytics();
    return onConsentChange(() => {
      forgetAnalytics();
      setAnswers((count) => count + 1);
    });
  }, []);

  useEffect(() => {
    const view = trackPageView(pathname || '/');
    if (!view) return;

    let seen = 0;
    let since = document.hidden ? 0 : Date.now();
    let scroll = 0;
    const onScroll = () => {
      const { scrollHeight } = document.documentElement;
      scroll = Math.max(scroll, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / scrollHeight) * 100)));
    };
    const report = () => {
      if (since) seen += Date.now() - since;
      since = 0;
      trackTimeOnPage(view, Math.round(seen / 1000), scroll);
    };
    const onVisibility = () => {
      if (document.hidden) report();
      else since = Date.now();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (since) report();
    };
  }, [pathname, answers]);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const trigger = target.closest<HTMLElement>('[data-analytics-event]');
      if (!trigger) return;

      const eventType = trigger.dataset.analyticsEvent;
      const label = trigger.dataset.analyticsLabel || trigger.textContent?.trim() || 'Unknown CTA';
      if (eventType !== 'cta_click') return;

      void trackClientAnalyticsEvent('cta_click', label, window.location.pathname || '/');
    };

    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, []);

  return null;
}
