'use client';

import { useLocale, useTranslations } from 'next-intl';

import { getPathname, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// Minimal EN / ID segmented control for the *current* path, so /about <-> /id/about.
// It loads the page anew: the language, header and footer live in the root layout, which a
// client-side navigation never renders again. The forced prefix (/en/about) makes the proxy
// remember the choice and redirect to the clean address.
export function LanguageToggle() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();

  const switchTo = (next: string) => {
    if (next === locale) return;
    window.location.assign(getPathname({ href: pathname, locale: next, forcePrefix: true }) + window.location.search);
  };

  return (
    <div className="b-lang" role="group" aria-label={t('languageLabel')}>
      {routing.locales.map((code) => (
        <button key={code} type="button" onClick={() => switchTo(code)} aria-pressed={code === locale}>
          {code === 'en' ? t('toggleEn') : t('toggleId')}
        </button>
      ))}
    </div>
  );
}
