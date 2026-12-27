import { useLocale, useTranslations } from 'next-intl';

import { CookieSettingsButton } from '@/components/CookieQuestion';
import { englishMenuLabel, siteProfile, withGuides, withNewServices, withProductLinks } from '@/config/site-profile';
import type { SiteSettings } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

type FooterLink = { href: string; label: string; enabled?: boolean };

type SiteFooterProps = {
  siteName: string;
  settings: SiteSettings;
};

export function SiteFooter({ siteName, settings }: SiteFooterProps) {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const translated = tNav.raw('links') as Record<string, string>;
  const brandName = siteName.endsWith('.') ? siteName.slice(0, -1) : siteName;
  const logo =
    settings.branding.headerLogo || settings.organizationLogo || settings.branding.footerLogo || '/brand/vanaila-logo.png';

  const enabled = (links: readonly FooterLink[], fallback: readonly FooterLink[]) => {
    const on = links.filter((link) => link.enabled !== false);
    return on.length > 0 ? on : [...fallback];
  };
  const { fallbackNavigator, fallbackServices, productLinks } = siteProfile.navigation;
  const isProduct = (link: FooterLink) => productLinks.some((product) => product.href === link.href);
  const order = (link: FooterLink) => productLinks.findIndex((product) => product.href === link.href);
  const products = withProductLinks(settings.navigation.footerServiceLinks)
    .filter((link) => link.enabled !== false && isProduct(link))
    .sort((a, b) => order(a) - order(b));
  const serviceLinks = settings.navigation.footerServiceLinks;
  const services = enabled(serviceLinks.length ? withNewServices(serviceLinks) : [], fallbackServices).filter((link) => !isProduct(link));

  const groups = [
    { title: t('products'), links: products },
    { title: t('services'), links: services },
    {
      title: t('company'),
      links: enabled(withGuides(settings.navigation.footerNavigatorLinks), fallbackNavigator).filter(
        (link) => link.href !== '/' && !isProduct(link)
      )
    }
  ];

  const { contact, social } = settings;
  const talk = [
    { href: contact.whatsappHref || social.chatHref, label: 'WhatsApp' },
    { href: contact.emailHref || social.emailHref, label: contact.emailValue || 'Email' },
    { href: contact.instagramHref || social.instagramHref, label: 'Instagram' }
  ].filter((link) => link.href);

  return (
    <footer className="b-footer">
      <div className="b-footer__grid">
        <div className="b-col">
          <Link href="/" className="b-logo" aria-label={brandName}>
            <img src={logo} alt={brandName} loading="lazy" decoding="async" />
          </Link>
          <p>{t('about')}</p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            {group.links.map((link) => (
              <Link key={`${link.href}-${link.label}`} href={link.href}>
                {locale === 'en' ? englishMenuLabel(link) : translated[link.href] || link.label}
              </Link>
            ))}
          </nav>
        ))}
        <div>
          <h2>{t('connect')}</h2>
          {talk.map((link) => (
            <a key={link.label} href={link.href} {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {link.label}
            </a>
          ))}
        </div>
      </div>
      <div className="b-footer__end">
        <span>{settings.branding.copyrightText.trim() || `© ${new Date().getFullYear()} ${brandName}`}</span>
        <nav aria-label={t('legal')}>
          <Link href="/privacy-policy">{t('privacyPolicy')}</Link>
          <Link href="/terms">{t('termsOfService')}</Link>
          <Link href="/data-collection">{t('dataCollection')}</Link>
          <Link href="/cookie-policy">{t('cookiePolicy')}</Link>
          <Link href="/data-requests">{t('dataRequests')}</Link>
          <CookieSettingsButton className="" />
        </nav>
      </div>
    </footer>
  );
}
