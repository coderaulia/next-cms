'use client';

import { usePathname } from 'next/navigation';

import { usesGoogleTag, usesMetaPixel } from '@/features/cms/tracking';
import type { SiteSettings } from '@/features/cms/types';

import { BrandContactProvider } from './brand';
import { CustomCursorProvider } from './CustomCursor';
import { CookieQuestion } from './CookieQuestion';
import { GoogleTag } from './GoogleTag';
import { MetaPixel } from './MetaPixel';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

type NavItem = {
  href: string;
  label: string;
  children?: NavItem[];
};

type AppShellProps = {
  siteName: string;
  navItems: NavItem[];
  settings: SiteSettings;
  nonce?: string;
  children: React.ReactNode;
};

export function AppShell({ siteName, navItems, settings, nonce, children }: AppShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isTemplatePreview = /^(\/[a-z]{2})?\/templates\/[^/]+/.test(pathname);

  if (isAdminRoute || isTemplatePreview) {
    return <>{children}</>;
  }

  return (
    <BrandContactProvider whatsappHref={settings.contact.whatsappHref || settings.social.chatHref || ''}>
      <CustomCursorProvider>
        <div className="b-site">
          <SiteHeader siteName={siteName} navItems={navItems} settings={settings} />
          {children}
          <SiteFooter siteName={siteName} settings={settings} />
          <CookieQuestion google={usesGoogleTag(settings)} meta={usesMetaPixel(settings)} />
          {usesGoogleTag(settings) ? <GoogleTag tracking={settings.tracking} nonce={nonce} /> : null}
          {usesMetaPixel(settings) ? <MetaPixel id={settings.tracking.metaPixelId} nonce={nonce} /> : null}
        </div>
      </CustomCursorProvider>
    </BrandContactProvider>
  );
}
