import type { ServiceDetailPageId } from './site-profile';

// One place for every starting price shown on the public site, in millions of rupiah. English pages show the dollar price from the list below.
// Service plans on the service pages stay editable in the CMS; keep their lowest plan equal to these.
export const servicePricesMillion: Record<ServiceDetailPageId, number> = {
  'service-website-development': 1.5,
  'service-secure-online-shops': 3.5,
  'service-custom-business-tools': 5.5,
  'service-ai-for-business': 7.5,
  'service-marketing-videos': 0.2,
  'service-mobile-business-app': 15,
  'service-official-business-email': 1.5
};

/** One AI feature inside a custom business tool. */
export const aiFeatureMillion = 2.5;

export const productPrices = {
  psikotestMonthlyMillion: 0.099,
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

/**
 * Rupiah price in millions -> dollar price for clients abroad. These are set prices, not an exchange rate.
 * A rupiah price that is missing here stays in rupiah on the English pages.
 */
const dollars: Record<number, number> = {
  0.099: 6, // Psikotest, billed in rupiah on its own site
  0.15: 40,
  0.175: 45,
  0.2: 50,
  0.7: 180,
  1.2: 320,
  1.5: 350,
  2.5: 500,
  3.5: 750,
  5: 1200,
  5.5: 1500,
  6.5: 1600,
  7.5: 1500,
  12.5: 3200,
  15: 3500,
  18.5: 4200,
  35: 8000
};

/** Dollar prices of one service that differ from the list above, by page id. */
const serviceDollars: Partial<Record<string, Record<number, number>>> = {
  'service-official-business-email': { 1.5: 150, 4.5: 400 }
};

const thousands = (amount: number) => Math.round(amount * 1000);

/** Rupiah in English words. Below one million it is written in thousands. */
const rupiahInEnglish = (amount: number) => (amount < 1 ? `IDR\u00a0${thousands(amount)},000` : `IDR\u00a0${amount}\u00a0million`);

/** A price in millions of rupiah, written for each language: dollars in English, rupiah in Indonesian. Pass the page id when the price belongs to a service. */
type PriceWriter = (amount: number, service?: string) => string;
export const priceInMillions: { en: PriceWriter; id: PriceWriter } = {
  en: (amount, service) => {
    const price = (service && serviceDollars[service]?.[amount]) || dollars[amount];
    return price ? `$${price.toLocaleString('en-US')}` : rupiahInEnglish(amount);
  },
  id: (amount) => (amount < 1 ? `Rp${thousands(amount)}\u00a0ribu` : `Rp${String(amount).replace('.', ',')}\u00a0juta`)
};

/** For pages that exist only in English: under /id the visitor still gets rupiah. */
export const englishPagePrice = (locale: string): PriceWriter => (locale === 'id' ? rupiahInEnglish : priceInMillions.en);

/** The same price for search engines: a plain number with its currency. */
export function schemaPrice(amount: number, locale: string, service?: string) {
  const price = locale === 'id' ? undefined : (service && serviceDollars[service]?.[amount]) || dollars[amount];
  return price ? { price, priceCurrency: 'USD' } : { price: thousands(amount) * 1000, priceCurrency: 'IDR' };
}

const RUPIAH = /(?:IDR|Rp)\s*(?:(\d+(?:\.\d+)?)\s*(?:million|M)\b|(\d{1,3})(?:,000(?!,?\d)|k\b))/gi;

/** Our own prices in a blog post are always written "from IDR …"; those become dollars. Other rupiah amounts in the story stay. */
export const postPricesToDollars = (post: string) =>
  post.replace(/(?:\]\(\/([a-z-]+)\) )?\bfrom IDR\s\d[\d.,]*(?:\smillion|k\b)?/g, (price, page?: string) =>
    pricesToDollars(price, page && `service-${page}`)
  );

/** Rupiah prices inside a CMS text, in dollars. "IDR 2 million / $450" sets the dollar price by hand. */
export function pricesToDollars(text: string, service?: string) {
  const byHand = /^[^$]*\/\s*(\$.*)$/.exec(text.trim());
  if (byHand) return byHand[1];
  return text.replace(RUPIAH, (_, millions?: string, thousand?: string) =>
    priceInMillions.en(millions ? Number(millions) : Number(thousand) / 1000, service)
  );
}
