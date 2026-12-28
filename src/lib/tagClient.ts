'use client';

/** Tells the page that a customer made an account for wedding invitations, so an advertising tag can count it. */
export const ACCOUNT_CREATED_EVENT = 'cms:account-created';

/** Advertising companies set their cookies on the whole domain, so they have to be removed there too. */
export function removeCookies(names: RegExp) {
  const domains = ['', `; domain=${window.location.hostname}`, `; domain=.${window.location.hostname}`];
  for (const name of document.cookie.split('; ').map((part) => part.split('=')[0])) {
    if (!names.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

export function opensWhatsApp(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  return Boolean(link && /(^|\.)(wa\.me|whatsapp\.com)$/.test(link.hostname));
}
