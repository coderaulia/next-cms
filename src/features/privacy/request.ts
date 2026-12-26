import { readCookieValue } from '@/services/requestSecurity';

import { consentCookie, readConsent } from './consent';

export const consentOf = (request: Request) => readConsent(readCookieValue(request, consentCookie));
