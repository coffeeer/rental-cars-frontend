'use client';

import { startOfDay } from 'date-fns';
import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};
const getTodayKey = () => startOfDay(new Date()).getTime();
const getServerSnapshot = () => null;

/**
 * Today's date in the browser's timezone; null when rendering on the server and during hydration.
 * Used for timezone-dependent values so server and client HTML always match.
 */
export function useClientToday(): Date | null {
  const key = useSyncExternalStore(noopSubscribe, getTodayKey, getServerSnapshot);

  return key === null ? null : new Date(key);
}
