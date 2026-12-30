'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * Keeps the filters of an admin list in the address, both ways: a changed filter is written to the address,
 * and an address that changes from outside (menu click, back button) is handed to `applyUrl`.
 */
export function useListUrl(query: string, applyUrl: (params: URLSearchParams) => void) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.toString();
  const known = useRef(current);
  const pending = useRef(new Set<string>());
  const apply = useRef(applyUrl);

  useEffect(() => {
    apply.current = applyUrl;
  });

  useEffect(() => {
    if (current === known.current) {
      pending.current.clear();
      return;
    }
    // An address this page wrote itself, overtaken by a newer one that is still on its way.
    if (pending.current.has(current)) return;
    known.current = current;
    pending.current.clear();
    apply.current(new URLSearchParams(current));
  }, [current]);

  useEffect(() => {
    if (query === known.current) return;
    known.current = query;
    pending.current.add(query);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [query, pathname, router]);
}
