'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Link, usePathname } from '@/i18n/navigation';
import { siteProfile, withProductsMenu } from '@/config/site-profile';
import type { SiteSettings } from '@/features/cms/types';

import { Action, useWhatsApp } from './brand';
import { LanguageToggle } from './LanguageToggle';

type NavItem = {
  href: string;
  label: string;
  enabled?: boolean;
  children?: NavItem[];
};

type SiteHeaderProps = {
  siteName: string;
  navItems: NavItem[];
  settings: SiteSettings;
};

const DEFAULT_LOGO = '/brand/vanaila-logo.png';

export function SiteHeader({ siteName, navItems, settings }: SiteHeaderProps) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const whatsApp = useWhatsApp();
  const [stuck, setStuck] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  // Menus remember the page they were opened on, so following a link closes them.
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const [productsOn, setProductsOn] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);
  const menuOpen = menuOn === pathname;
  const productsOpen = productsOn === pathname;

  const brandName = siteName.endsWith('.') ? siteName.slice(0, -1) : siteName;
  const brandLogo = settings.branding.headerLogo || settings.organizationLogo || DEFAULT_LOGO;
  const notes = t.raw('productNotes') as Record<string, string>;
  const translated = t.raw('links') as Record<string, string>;
  const { productLinks } = siteProfile.navigation;

  // The logo already leads home, and products live in their own menu, so neither is repeated as a top-level link.
  const links = useMemo(() => {
    const headerLinks = settings.navigation.headerLinks;
    const all = withProductsMenu(headerLinks.some((l) => l.enabled) ? headerLinks : navItems);
    return all.filter(
      (l) => l.enabled !== false && l.href !== '/' && !productLinks.some((product) => product.href === l.href)
    );
  }, [navItems, productLinks, settings.navigation.headerLinks]);

  const labelFor = (link: NavItem) => (locale === 'en' ? link.label : translated[link.href] || link.label);

  // "Book Consultation" to /contact is the CMS default; until someone sets their own button, offer WhatsApp.
  const { headerCtaHref, headerCtaLabel } = settings.navigation;
  const customCta = Boolean(headerCtaHref) && !(headerCtaHref === '/contact' && headerCtaLabel === 'Book Consultation');
  const cta = customCta
    ? { href: headerCtaHref, label: headerCtaLabel }
    : { href: whatsApp(t('chatMessage')), label: t('chat') };

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Editors can add any number of links: swap to the menu button when they no longer fit.
  useEffect(() => {
    const header = headerRef.current;
    const nav = navRef.current;
    if (!header || !nav) return;
    const measure = () => {
      const room = header.clientWidth - parseFloat(getComputedStyle(header).paddingLeft) * 2;
      const others = [...header.children].reduce(
        (sum, child) => (child === nav ? sum : sum + (child as HTMLElement).offsetWidth),
        0
      );
      setCollapsed(nav.scrollWidth + others + 64 > room);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [links, locale]);

  useEffect(() => {
    if (!menuOpen && !productsOpen) return;
    const close = () => {
      setMenuOn(null);
      setProductsOn(null);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    const onDown = (event: MouseEvent) => {
      if (productsOpen && !productsRef.current?.contains(event.target as Node)) setProductsOn(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [menuOpen, productsOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const productItems = (children: NavItem[]) =>
    children
      .filter((child) => child.enabled !== false)
      .map((child) => (
        <Link key={child.href} href={child.href} className="b-menu__item">
          <strong>{labelFor(child)}</strong>
          {notes[child.href] ? <span>{notes[child.href]}</span> : null}
        </Link>
      ));

  return (
    <>
      <header
        ref={headerRef}
        className={`b-header${stuck && !menuOpen ? ' is-stuck' : ''}${menuOpen ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}
      >
        <Link href="/" className="b-logo" aria-label={brandName}>
          <img src={brandLogo} alt={brandName} fetchPriority="high" decoding="async" />
        </Link>

        <nav ref={navRef} className="b-nav" aria-label={t('main')}>
          {links.map((link) =>
            link.children?.length ? (
              <div key={link.label} ref={productsRef} className="b-menu">
                <button
                  type="button"
                  aria-expanded={productsOpen}
                  onClick={() => setProductsOn(productsOpen ? null : pathname)}
                >
                  {labelFor(link)}
                  <svg width="11" height="7" viewBox="0 0 11 7" fill="none" aria-hidden="true">
                    <path d="M1 1l4.5 4.5L10 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {productsOpen ? <div className="b-menu__panel">{productItems(link.children)}</div> : null}
              </div>
            ) : (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>
                {labelFor(link)}
              </Link>
            )
          )}
        </nav>

        <div className="b-header__end">
          <LanguageToggle />
          <Action
            href={cta.href}
            track="Header CTA"
            className="b-btn b-btn--sm"
            style={
              stuck || menuOpen
                ? undefined
                : ({ '--btn': '#fff', '--btn-fg': '#1d1333' } as React.CSSProperties)
            }
          >
            {cta.label}
          </Action>
          <button
            type="button"
            className="b-burger"
            aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOn(menuOpen ? null : pathname)}
          >
            <svg width="26" height="18" viewBox="0 0 26 18" fill="none" aria-hidden="true">
              <path
                d={menuOpen ? 'M5 1l16 16M21 1L5 17' : 'M2 2h22M2 9h22M2 16h22'}
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div className="b-sheet">
          <nav aria-label={t('main')}>
            {links.map((link) =>
              link.children?.length ? (
                <div key={link.label} className="b-sheet__products">
                  {productItems(link.children)}
                </div>
              ) : (
                <Link key={link.href} href={link.href} className="b-sheet__link">
                  {labelFor(link)}
                </Link>
              )
            )}
          </nav>
          <LanguageToggle />
        </div>
      ) : null}
    </>
  );
}
