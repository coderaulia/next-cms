import { asString } from '@/lib/utils';

import type { SiteSettings, TrackingSettings } from './types';

const formats: Record<keyof TrackingSettings, RegExp> = {
  googleAdsId: /^AW-\d{6,15}$/,
  googleAdsWhatsappLabel: /^[\w-]{6,60}$/,
  googleAdsFormLabel: /^[\w-]{6,60}$/,
  googleAnalyticsId: /^G-[A-Z0-9]{6,15}$/,
  googleSiteVerification: /^[\w=-]{20,100}$/,
  bingSiteVerification: /^[A-Fa-f0-9]{16,64}$/,
  metaPixelId: /^\d{10,20}$/
};

/**
 * The id itself, or '' when the text holds none. Google, Bing and Meta hand out whole snippets, so a
 * pasted <meta> tag, a conversion written as "AW-123/label" and the code of the Meta Pixel work as well.
 */
export function cleanTrackingValue(field: keyof TrackingSettings, input: unknown) {
  let value = asString(input).trim();
  value = /content=["']([^"']+)["']/.exec(value)?.[1] ?? value;
  if (field === 'googleAdsWhatsappLabel' || field === 'googleAdsFormLabel') value = value.split('/').pop() ?? '';
  if (field === 'googleAdsId' || field === 'googleAnalyticsId') value = value.split('/')[0].toUpperCase();
  if (field === 'metaPixelId') value = /fbq\(\s*['"]init['"]\s*,\s*['"](\d+)['"]/.exec(value)?.[1] ?? value;
  value = value.trim();
  return formats[field].test(value) ? value : '';
}

export function asTrackingSettings(input: Record<string, unknown>) {
  const fields = Object.keys(formats) as (keyof TrackingSettings)[];
  return Object.fromEntries(fields.map((field) => [field, cleanTrackingValue(field, input[field])])) as TrackingSettings;
}

/** True once the owner has filled in an id: from then on pages load Google's tag and ask visitors about cookies. */
export function usesGoogleTag({ tracking }: Pick<SiteSettings, 'tracking'>) {
  return Boolean(tracking.googleAdsId || tracking.googleAnalyticsId);
}

/** True once the owner has filled in the id of a Meta Pixel. It loads for visitors who allow marketing. */
export function usesMetaPixel({ tracking }: Pick<SiteSettings, 'tracking'>) {
  return Boolean(tracking.metaPixelId);
}
