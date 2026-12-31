'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';

import { getAdminSession, primeAdminSession } from '@/features/cms/adminClientAuth';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { useCachedAdminSession } from '@/features/cms/useCachedAdminSession';
import { SESSION_EXPIRED_EVENT } from '@/lib/clientCsrf';

import { AdminNav } from './AdminNav';
import { NotificationBell } from './admin/NotificationBell';
import { AdminLoading } from './admin/AdminLoading';

type AdminShellProps = {
  title: string;
  description?: string;
  actions?: ReactNode | ((user: AdminSessionUser) => ReactNode);
  children: (user: AdminSessionUser) => ReactNode;
};

function loginHref(pathname: string) {
  const next = pathname.startsWith('/admin') ? pathname : '/admin';
  return `/admin/login?next=${encodeURIComponent(next)}`;
}

export function AdminShell({ title, description, actions, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const cachedUser = useCachedAdminSession();
  // undefined until the session check has answered
  const [checkedUser, setCheckedUser] = useState<AdminSessionUser | null | undefined>(undefined);
  const user = (checkedUser === undefined ? cachedUser : checkedUser) ?? null;
  const ready = checkedUser !== undefined || cachedUser !== undefined;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getAdminSession().then((sessionUser) => {
      if (cancelled) return;
      setCheckedUser(sessionUser);
      if (!sessionUser) router.replace(loginHref(pathname));
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  // Someone who has typed on this page may have unsaved work, so they get a message instead of the login page.
  const hasTyped = useRef(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    hasTyped.current = false;
    const onInput = () => {
      hasTyped.current = true;
    };
    const onExpired = () => {
      if (hasTyped.current) {
        setSessionExpired(true);
        return;
      }
      primeAdminSession(null);
      setCheckedUser(null);
      router.replace(loginHref(pathname));
    };

    window.addEventListener('input', onInput, true);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => {
      window.removeEventListener('input', onInput, true);
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    };
  }, [pathname, router]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeydown);
    return () => window.removeEventListener('keydown', onKeydown);
  }, [mobileNavOpen]);

  const breadcrumbs = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0 || (segments.length === 1 && segments[0] === 'admin')) {
      return [
        { label: 'Admin', href: '/admin', isLast: false },
        { label: 'Dashboard', href: '/admin', isLast: true }
      ];
    }

    const labelMap: Record<string, string> = {
      admin: 'Admin',
      blog: 'Posts',
      pages: 'Pages',
      portfolio: 'Portfolio',
      invitations: 'Invitations',
      data: 'Data & Backup',
      settings: 'Settings',
      'contact-submissions': 'Contact Leads',
      inbox: 'Email Inbox',
      documents: 'Documents',
      templates: 'Templates and terms',
      categories: 'Categories',
      media: 'Media Library',
      team: 'Team',
      sessions: 'Sessions',
      analytics: 'Analytics',
      audit: 'Audit Log',
      manual: 'Manual',
      onboarding: 'Setup Guide',
      'link-checker': 'Link Checker',
      redirects: 'Redirects',
      new: 'New',
      edit: 'Edit'
    };

    let accHref = '';
    return segments.map((seg, index) => {
      accHref += `/${seg}`;
      const isLast = index === segments.length - 1;
      const formatted = labelMap[seg] || (/^[\da-f]{8}-[\da-f-]{27}$/.test(seg) ? 'Details' : '') || seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        label: formatted,
        href: accHref,
        isLast
      };
    });
  }, [pathname]);

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <AdminNav user={user} isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        {mobileNavOpen ? (
          <div
            className="admin-sidebar-backdrop"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}
        <section className="admin-main">
          <header className="admin-main-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                className="admin-mobile-nav-toggle"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={20} />
              </button>
              <div className="admin-main-header-title-wrap">
                <nav aria-label="Breadcrumb" className="admin-breadcrumbs">
                  {breadcrumbs.map((crumb, idx) => (
                    <span key={crumb.href + idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {crumb.isLast ? (
                        <span className="admin-breadcrumb-current">{crumb.label}</span>
                      ) : crumb.href === '/admin/apps' ? (
                        // A menu group without a page of its own.
                        <span>{crumb.label}</span>
                      ) : (
                        <Link href={crumb.href} className="admin-breadcrumb-link">
                          {crumb.label}
                        </Link>
                      )}
                      {!crumb.isLast && <span className="admin-breadcrumb-separator">/</span>}
                    </span>
                  ))}
                </nav>
                <h1>{title}</h1>
                {description ? <p>{description}</p> : null}
              </div>
            </div>
            <div className="admin-main-header-actions">
              <NotificationBell />
              {user && actions ? (
                <div>{typeof actions === 'function' ? actions(user) : actions}</div>
              ) : null}
            </div>
          </header>
          {sessionExpired ? (
            <div className="admin-card admin-danger-card" role="alert">
              <p style={{ margin: '0 0 8px' }}>
                Your session has expired. Sign in again in a new tab, then come back here and save your work.
              </p>
              <div className="admin-actions">
                <a href="/admin/login" target="_blank" rel="noopener noreferrer" className="v2-btn v2-btn-primary">
                  Sign in again
                </a>
                <button type="button" className="v2-btn v2-btn-secondary" onClick={() => setSessionExpired(false)}>
                  Close message
                </button>
              </div>
            </div>
          ) : null}
          {!ready ? (
            <div className="admin-auth-loading">
              <div className="admin-auth-loading-panel">
                <AdminLoading label="Restoring your session..." />
              </div>
            </div>
          ) : user ? (
            children(user)
          ) : null}
        </section>
      </div>
    </main>
  );
}
