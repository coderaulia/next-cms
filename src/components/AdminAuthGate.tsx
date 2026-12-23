'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { getAdminSession } from '@/features/cms/adminClientAuth';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { useCachedAdminSession } from '@/features/cms/useCachedAdminSession';

type AdminAuthGateProps = {
  children: (user: AdminSessionUser) => ReactNode;
};

function loginHref(pathname: string) {
  const next = pathname.startsWith('/admin') ? pathname : '/admin';
  return `/admin/login?next=${encodeURIComponent(next)}`;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const cachedUser = useCachedAdminSession();
  // undefined until the session check has answered
  const [checkedUser, setCheckedUser] = useState<AdminSessionUser | null | undefined>(undefined);
  const user = (checkedUser === undefined ? cachedUser : checkedUser) ?? null;
  const ready = checkedUser !== undefined || cachedUser !== undefined;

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

  if (!ready) {
    return (
      <div className="admin-auth-loading">
        <div className="admin-auth-loading-panel">
          <span className="admin-chip admin-chip-muted">Loading admin</span>
          <p className="admin-subtle">Restoring your session.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children(user)}</>;
}