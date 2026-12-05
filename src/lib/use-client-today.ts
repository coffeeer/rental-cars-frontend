'use client';

import { startOfDay } from 'date-fns';
import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};
const getTodayKey = () => startOfDay(new Date()).getTime();
const getServerSnapshot = () => null;

/**
 * Today in the browser's timezone; null during server render and hydration so the HTML always matches.
 */
export function useClientToday(): Date | null {
  const key = useSyncExternalStore(noopSubscribe, getTodayKey, getServerSnapshot);

  return key === null ? null : new Date(key);
}
