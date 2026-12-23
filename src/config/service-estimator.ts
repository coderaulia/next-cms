import { servicePricesMillion } from './offers';

// Numbers behind the estimator on /service; names live in messages under service.estimator, in the same order.
// Keep plan prices equal to the plans on the service pages (CMS). null = custom quote.
// A feature holds the index of the first plan that includes it. null = an extra that is always quoted.
export const serviceEstimator = [
  {
    id: 'website',
    prices: [servicePricesMillion['service-website-development'], 3.5, 7.5, null],
    features: [1, 1, 2, 2, 2, null, null]
  },
  {
    id: 'shop',
    prices: [servicePricesMillion['service-secure-online-shops'], 6.5, 18.5, null],
    features: [1, 1, 2, 2, 3, 3, null]
  },
  {
    id: 'tools',
    prices: [servicePricesMillion['service-custom-business-tools'], 12.5, null],
    features: [0, 0, 1, 1, 2, 2]
  },
  {
    id: 'ai',
    prices: [servicePricesMillion['service-ai-for-business'], 15, null],
    features: [0, 0, 1, 1, 2, 2]
  },
  {
    id: 'video',
    prices: [servicePricesMillion['service-marketing-videos'], 0.7, 1.2],
    features: [0, 0, 1, 1, 2, 2, null, null]
  },
  {
    id: 'mobile',
    prices: [servicePricesMillion['service-mobile-business-app'], 35, null],
    features: [0, 1, 1, 1, 2, 2]
  },
  {
    id: 'email',
    prices: [servicePricesMillion['service-official-business-email'], 4.5, null],
    features: [0, 0, 1, 1, 2, 2]
  }
] as const satisfies ReadonlyArray<{ id: string; prices: ReadonlyArray<number | null>; features: ReadonlyArray<number | null> }>;
