import { createHash } from 'node:crypto';

import type { Guide } from './types';

/** Changes with every word and price, so a test can tell when the PDF is older than the page. */
export const guideHash = ({ copy, updated, tone }: Guide, locale: 'en' | 'id') =>
  createHash('sha256').update(JSON.stringify([copy[locale], updated, tone])).digest('hex').slice(0, 10);
