import { describe, expect, it } from 'vitest';

import { priceInMillions, postPricesToDollars, pricesToDollars, servicePricesMillion } from '@/config/offers';
import { serviceEstimator } from '@/config/service-estimator';
import { servicePages } from '@/config/service-pages';
import type { ServiceDetailPageId } from '@/config/site-profile';
import { flowrazeCopy } from '@/content/flowraze';
import { hrisCopy } from '@/content/hris';
import { lmsCopy } from '@/content/lms';
import { localizeServicePage, priceToIndonesian } from '@/content/localizeServicePage';
import { muzikPlayerCopy } from '@/content/muzikplayer';
import { productsCopy } from '@/content/products';
import { psikotestCopy } from '@/content/psikotest';
import { serviceDetailCopy } from '@/content/serviceDetail';
import { servicePagesId } from '@/content/servicePagesId';
import { studioCopy } from '@/content/studio';
import { vanailaChatCopy } from '@/content/vanailachat';
import { getDefaultContent } from '@/features/cms/defaultContent';
import type { LandingPage } from '@/features/cms/types';

/** The keys and list lengths of a text file, without the words. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  return value === '' ? 'empty' : typeof value;
}

describe('page texts', () => {
  it.each(
    Object.entries({
      productsCopy, psikotestCopy, hrisCopy, flowrazeCopy, lmsCopy, studioCopy, vanailaChatCopy, muzikPlayerCopy, serviceDetailCopy
    })
  )('%s has the same parts in both languages', (_, copy) => {
    expect(shape(copy.id)).toEqual(shape(copy.en));
  });
});

describe('Indonesian service pages', () => {
  const { pages } = getDefaultContent();
  const ids = Object.keys(servicePages) as ServiceDetailPageId[];
  const cmsPage = (id: ServiceDetailPageId) => pages[id] as LandingPage & { id: ServiceDetailPageId };

  it.each(ids)('%s has words for every section, answer, card and question', (id) => {
    const config = servicePages[id];
    const text = servicePagesId[id];
    expect(Object.keys(text.sections).sort()).toEqual(cmsPage(id).sections.map((section) => section.id).sort());
    expect(Object.keys(text.answers).sort()).toEqual(config.answers.map((answer) => answer.plan).sort());
    expect(Object.keys(text.related).sort()).toEqual(config.related.map((item) => item.href).sort());
    expect(Boolean(text.relatedAll)).toBe(Boolean(config.relatedAll));
    expect(text.helper?.groups.map((group) => group.rows.length)).toEqual(config.helper?.groups.map((group) => group.rows.length));
    expect(text.helper?.chat?.lines.map((line) => line.from)).toEqual(config.helper?.chat?.lines.map((line) => line.from));
    expect(text.faq).toHaveLength(config.faq.length);
    for (const section of cmsPage(id).sections) {
      const words = text.sections[section.id];
      expect((words.body ?? '').split('\n')).toHaveLength(section.body.split('\n').length);
      // The hero shows the button of the closing section, not its own.
      if (section.id !== 'hero') expect(Boolean(words.ctaLabel)).toBe(Boolean(section.ctaLabel));
    }
  });

  it('takes the plans and their prices from the CMS', () => {
    const page = cmsPage('service-website-development');
    const sections = page.sections
      .filter((section) => section.id !== 'plan-landing')
      .map((section) => (section.id === 'plan-1' ? { ...section, mediaAlt: 'IDR 4.0M' } : section));
    const localized = localizeServicePage({ ...page, sections }, 'id').page.sections;
    expect(localized.some((section) => section.id === 'plan-landing')).toBe(false);
    expect(localized.find((section) => section.id === 'plan-1')).toMatchObject({ heading: 'Website perusahaan', mediaAlt: 'Rp4\u00a0juta' });
    expect(localizeServicePage(page, 'en').page).toEqual({ ...page, sections: page.sections.map((section) => expect.objectContaining({ id: section.id, heading: section.heading })) });
  });

  it('shows the same video prices on the page and in the estimator', () => {
    const plans = cmsPage('service-marketing-videos').sections.filter((section) => section.id.startsWith('plan-'));
    const prices = serviceEstimator.find((item) => item.id === 'video')!.prices;
    expect(plans.map((plan) => pricesToDollars(plan.mediaAlt).replace(' a month', '').replace(/ /g, '\u00a0'))).toEqual(prices.map((amount) => priceInMillions.en(amount)));
    expect(prices[0]).toBe(servicePricesMillion['service-marketing-videos']);
  });

  it('rewrites prices only when it understands them', () => {
    expect(priceToIndonesian('IDR 3.5 million')).toBe('Rp3,5\u00a0juta');
    expect(priceToIndonesian('IDR 15.0M')).toBe('Rp15\u00a0juta');
    expect(priceToIndonesian('IDR 200,000')).toBe('Rp200\u00a0ribu');
    expect(priceToIndonesian('IDR 1.2 million a month')).toBe('Rp1,2\u00a0juta per bulan');
    expect(priceToIndonesian('Custom Pricing')).toBe('');
    expect(priceToIndonesian('IDR 500k a month')).toBe('IDR 500k a month');
    expect(priceToIndonesian('IDR 2 million / $450')).toBe('Rp2\u00a0juta');
  });

  it('writes CMS prices in dollars on the English page', () => {
    expect(pricesToDollars('IDR 1.5 million')).toBe('$350');
    expect(pricesToDollars('IDR 1.2 million a month')).toBe('$320 a month');
    expect(pricesToDollars('1 revision per video\nIDR 175,000 per video')).toBe('1 revision per video\n$45 per video');
    expect(pricesToDollars('IDR 2 million / $450')).toBe('$450');
    // No dollar price set for this amount, so it is not made up.
    expect(pricesToDollars('IDR 2 million')).toBe('IDR\u00a02\u00a0million');
    expect(pricesToDollars('IDR 1,000,000')).toBe('IDR 1,000,000');
  });

  it('gives business email its own dollar prices', () => {
    const page = cmsPage('service-official-business-email');
    const plans = localizeServicePage(page, 'en').page.sections.filter((section) => section.id.startsWith('plan-'));
    expect(plans.map((plan) => plan.mediaAlt)).toEqual(expect.arrayContaining(['$150', '$400']));
    expect(postPricesToDollars('[email](/official-business-email) from IDR 1.5 million, a [site](/website-development) from IDR 1.5 million')).toBe(
      '[email](/official-business-email) from $150, a [site](/website-development) from $350'
    );
  });

  it('converts only our own prices in a blog post', () => {
    expect(postPricesToDollars('A fee went from Rp40,000 to IDR 200,000. We make [videos](/marketing-videos) from IDR 200,000, and tests start from IDR 99k a month.')).toBe(
      'A fee went from Rp40,000 to IDR 200,000. We make [videos](/marketing-videos) from $50, and tests start from $6 a month.'
    );
  });

  it('has a dollar price for every price in the default content', () => {
    for (const page of Object.values(getDefaultContent().pages)) {
      const texts = [page.seo.metaDescription, ...page.sections.flatMap(({ mediaAlt, body }) => [mediaAlt, body])];
      for (const text of texts) expect(pricesToDollars(text ?? '', page.id)).not.toMatch(/IDR|Rp/);
    }
  });
});
