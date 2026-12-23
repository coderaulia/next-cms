'use client';

import { useLocale, useTranslations } from 'next-intl';

import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// Minimal EN / ID segmented control. Switches locale on the *current* path
// (locale-agnostic pathname from next-intl), so /about <-> /id/about.
export function LanguageToggle() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const switchTo = (next: string) => {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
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
