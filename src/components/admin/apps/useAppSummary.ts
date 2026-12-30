'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppId, AppResult } from '@/features/apps/apps';

export type Loaded = { result: AppResult; receivedAt: number };

/** `loaded` stays while a refresh runs, so the numbers do not jump away. */
export function useAppSummary(id: AppId) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const load = useCallback(
    async (refresh: boolean) => {
      const turn = ++latest.current;
      setLoading(true);
      let result: AppResult = { status: 'unavailable' };
      try {
        const response = await fetch(`/api/admin/apps/${id}${refresh ? '?refresh=1' : ''}`, { cache: 'no-store' });
        if (response.ok) result = (await response.json()) as AppResult;
      } catch {
        // Shown as unavailable.
      }
      if (turn !== latest.current) return;
      setLoaded({ result, receivedAt: Date.now() });
      setLoading(false);
    },
    [id]
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  return { loaded, loading, refresh: () => void load(true) };
}
