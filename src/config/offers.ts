import type { ServiceDetailPageId } from './site-profile';

// One place for every starting price shown on the public site (IDR).
// Service plans on the service pages stay editable in the CMS; keep their lowest plan equal to these.
export const servicePricesMillion: Record<ServiceDetailPageId, number> = {
  'service-website-development': 1.5,
  'service-secure-online-shops': 3.5,
  'service-custom-business-tools': 5.5,
  'service-ai-for-business': 7.5,
  'service-mobile-business-app': 15,
  'service-official-business-email': 1.5
};

/** One AI feature inside a custom business tool. */
export const aiFeatureMillion = 2.5;

export const productPrices = {
  psikotestMonthlyThousand: 99,
  hrisLifetimeMillion: 5,
  lmsLifetimeMillion: 5
} as const;

// Flowraze is not open yet, so it has no link: its buttons ask on WhatsApp instead.
export const productLinks = {
  psikotest: 'https://psikotest.vanaila.com/signup',
  lms: 'https://briliamind.asia',
  studio: 'https://studio.vanaila.com/',
  vanailachat: 'https://github.com/coderaulia/vanailachat/releases/latest',
  muzikplayer: 'https://github.com/coderaulia/muzik'
} as const;

/** A price in millions of rupiah, written the way each language does. */
export const priceInMillions = {
  en: (amount: number) => `IDR\u00a0${amount}\u00a0million`,
  id: (amount: number) => `Rp${String(amount).replace('.', ',')}\u00a0juta`
};
