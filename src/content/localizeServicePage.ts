import { priceInMillions, pricesToDollars } from '@/config/offers';
import { servicePages, type ServicePageConfig } from '@/config/service-pages';
import type { ServiceDetailPageId } from '@/config/site-profile';
import type { LandingPage, PageSection } from '@/features/cms/types';

import { servicePagesId } from './servicePagesId';

// Buttons an editor added to the closing section, by their English label.
const buttonsId: Record<string, string> = { 'Get a Free Technical Audit': 'Minta audit teknis gratis' };

/** "IDR 3.5 million" or "IDR 3.5M" becomes "Rp3,5 juta", "IDR 200,000" becomes "Rp200 ribu"; "a month" is kept. A price without a number gets the "custom quote" words of the page. */
export function priceToIndonesian(text: string) {
  // The dollar price after a slash is for the English page.
  const price = text.replace(/\s*\/\s*\$.*$/, '');
  if (!/\d/.test(price)) return '';
  const [, millions, thousands, monthly] =
    /^\s*(?:IDR|Rp)\s*(?:(\d+(?:\.\d+)?)\s*(?:M|million)|(\d{1,3}),000)(\s+a\s+month)?\s*$/i.exec(price) ?? [];
  if (!millions && !thousands) return price;
  return `${priceInMillions.id(millions ? Number(millions) : Number(thousands) / 1000)}${monthly ? ' per bulan' : ''}`;
}

/** The service page in the visitor's language. Runs on the server, so the browser only receives the page it shows. */
export function localizeServicePage(
  page: LandingPage & { id: ServiceDetailPageId },
  locale: string
): { page: LandingPage; config: ServicePageConfig; trackNames: Record<string, string> } {
  const config = servicePages[page.id];
  const trackNames = { ...Object.fromEntries(page.sections.map(({ id, heading }) => [id, heading])), page: page.title, noun: config.noun };
  if (locale !== 'id') {
    const sections = page.sections.map((section) =>
      section.id.startsWith('plan-') ? { ...section, body: pricesToDollars(section.body, page.id), mediaAlt: pricesToDollars(section.mediaAlt, page.id) } : section
    );
    return { page: { ...page, sections }, config, trackNames };
  }

  const text = servicePagesId[page.id];
  const toIndonesian = (section: PageSection): PageSection => {
    const words = text.sections[section.id];
    if (!words) return section;
    const translated = { ...section, ...words };
    if (section.id.startsWith('plan-')) {
      return { ...translated, mediaAlt: priceToIndonesian(section.mediaAlt), theme: { ...section.theme, accent: '' } };
    }
    if (section.id === 'hero') return { ...translated, mediaAlt: text.heroAlt ?? '' };
    if (section.id === 'cta') return { ...translated, mediaAlt: buttonsId[section.mediaAlt.trim()] ?? section.mediaAlt };
    return translated;
  };

  return {
    trackNames,
    page: { ...page, title: text.title, sections: page.sections.map(toIndonesian) },
    config: {
      ...config,
      noun: text.noun,
      message: text.message,
      heroImage: config.heroImage && { ...config.heroImage, alt: text.heroAlt ?? config.heroImage.alt },
      plansHeading: text.plansHeading,
      plansIntro: text.plansIntro,
      answers: config.answers.map((answer) => ({ ...answer, label: text.answers[answer.plan] ?? answer.label })),
      helper: config.helper && (text.helper ?? config.helper),
      relatedHeading: text.relatedHeading,
      related: config.related.map((item) => ({ ...item, ...text.related[item.href] })),
      relatedAll: config.relatedAll && { ...config.relatedAll, label: text.relatedAll ?? config.relatedAll.label },
      faqHeading: text.faqHeading,
      faq: text.faq
    }
  };
}
