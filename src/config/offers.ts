import type { ServiceDetailPageId } from './site-profile';

// One place for every starting price shown on the public site (IDR).
// Service plans on the service pages stay editable in the CMS; keep their lowest plan equal to these.
export const servicePricesMillion: Record<ServiceDetailPageId, number> = {
  'service-website-development': 1.5,
  'service-secure-online-shops': 3.5,
  'service-custom-business-tools': 5.5,
  'service-mobile-business-app': 15,
  'service-official-business-email': 1.5
};

export const productPrices = {
  psikotestMonthlyThousand: 99,
  hrisLifetimeMillion: 5,
  lmsLifetimeMillion: 5
} as const;

export const productLinks = {
  psikotest: 'https://psikotest.vanaila.com/signup',
  flowraze: 'https://flowraze.app',
  lms: 'https://briliamind.asia',
  studio: 'https://studio.vanaila.com/',
  vanailachat: 'https://github.com/coderaulia/vanailachat/releases/latest',
  muzikplayer: 'https://github.com/coderaulia/muzik'
} as const;
