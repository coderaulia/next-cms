'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Link, usePathname } from '@/i18n/navigation';
import { englishMenuLabel, siteProfile, withProductsMenu } from '@/config/site-profile';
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

// Keeps an open panel inside the window, whichever menu it belongs to.
function keepOnScreen(panel: HTMLDivElement | null) {
  if (!panel) return;
  panel.style.marginLeft = '';
  const overflow = panel.getBoundingClientRect().right - (document.documentElement.clientWidth - 24);
  if (overflow > 0) panel.style.marginLeft = `${-overflow}px`;
}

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
  // One value for all dropdowns, so opening one always closes the others.
  const [dropdown, setDropdown] = useState<{ page: string; index: number } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuOpen = menuOn === pathname;
  const openIndex = dropdown?.page === pathname ? dropdown.index : -1;

  const brandName = siteName.endsWith('.') ? siteName.slice(0, -1) : siteName;
  const brandLogo = settings.branding.headerLogo || settings.organizationLogo || DEFAULT_LOGO;
  const notes = t.raw('productNotes') as Record<string, string>;
  const overview = t.raw('overview') as Record<string, string>;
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

  const labelFor = (link: NavItem) => (locale === 'en' ? englishMenuLabel(link) : translated[link.href] || link.label);
  // "/products" reads "All products" as a link, but its menu is just "Products".
  const menuLabel = (link: NavItem) => labelFor(link.href === '/products' ? { ...link, href: '#products' } : link);
  // The menu name is a button, so its own page is listed first unless the menu already has it.
  const menuItems = (link: NavItem) => {
    const children = (link.children ?? []).filter((child) => child.enabled !== false);
    const isPage = link.href.startsWith('/') && !children.some((child) => child.href === link.href);
    return isPage ? [{ href: link.href, label: link.label, overview: true }, ...children] : children;
  };

  // "Book Consultation" to /contact is the CMS default; until someone sets their own button, offer WhatsApp.
  const { headerCtaHref, headerCtaLabel } = settings.navigation;
  const customCta = Boolean(headerCtaHref) && !(headerCtaHref === '/contact' && headerCtaLabel === 'Book Consultation');
  const cta = customCta
    ? { href: headerCtaHref, label: locale === 'en' ? headerCtaLabel : t('contactUs') }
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
    if (!menuOpen && openIndex < 0) return;
    const close = () => {
      setMenuOn(null);
      setDropdown(null);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    // Closes the dropdown when a click or the keyboard focus goes anywhere outside the menus.
    const onLeave = (event: Event) => {
      if (!(event.target as Element).closest?.('.b-menu')) setDropdown(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onLeave);
    document.addEventListener('focusin', onLeave);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onLeave);
      document.removeEventListener('focusin', onLeave);
      window.removeEventListener('resize', close);
    };
  }, [menuOpen, openIndex]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const itemLinks = (items: (NavItem & { overview?: boolean })[]) =>
    items.map((item) => (
      <Link key={item.href} href={item.href} className="b-menu__item" onClick={() => setDropdown(null)}>
        <strong>{(item.overview && overview[item.href]) || labelFor(item)}</strong>
        {notes[item.href] ? <span>{notes[item.href]}</span> : null}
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
          {links.map((link, index) =>
            link.children?.length ? (
              <div key={link.label} className="b-menu">
                <button
                  type="button"
                  aria-expanded={openIndex === index}
                  onClick={() => setDropdown(openIndex === index ? null : { page: pathname, index })}
                >
                  {menuLabel(link)}
                  <svg width="11" height="7" viewBox="0 0 11 7" fill="none" aria-hidden="true">
                    <path d="M1 1l4.5 4.5L10 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {openIndex === index ? (
                  <div
                    ref={keepOnScreen}
                    className={`b-menu__panel${menuItems(link).length < 5 ? ' b-menu__panel--short' : ''}`}
                  >
                    {itemLinks(menuItems(link))}
                  </div>
                ) : null}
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
                <div key={link.label} className="b-sheet__group">
                  <p>{menuLabel(link)}</p>
                  <div className="b-sheet__items">{itemLinks(menuItems(link))}</div>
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
