import { useLocale } from 'next-intl';

import { defaultLocale, type Locale } from './routing';

export type PageCopy<T> = Record<Locale, T>;

/** The texts of one page. TypeScript refuses an Indonesian version that misses something the English one has. */
export function defineCopy<T>(copy: { en: T; id: NoInfer<T> }): PageCopy<T> {
  return copy;
}

export function copyFor<T>(copy: PageCopy<T>, locale: string): T {
  return copy[locale as Locale] ?? copy[defaultLocale];
}

/** The page's texts in the visitor's language. */
export function useCopy<T>(copy: PageCopy<T>): T {
  return copyFor(copy, useLocale());
}
