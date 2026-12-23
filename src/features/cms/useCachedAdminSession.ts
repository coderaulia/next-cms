'use client';

import { useSyncExternalStore } from 'react';

import { getCachedAdminSession } from './adminClientAuth';

const subscribe = () => () => {};

/**
 * The signed-in user remembered by this browser tab, or undefined when unknown.
 * The server can't know it, so it stays undefined until React has taken over the server's HTML;
 * reading it earlier makes the two disagree and React throws the page away.
 */
export function useCachedAdminSession() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return hydrated ? getCachedAdminSession() : undefined;
}
