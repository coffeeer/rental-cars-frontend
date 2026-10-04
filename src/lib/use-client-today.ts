'use client';

import { startOfDay } from 'date-fns';
import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};
const getTodayKey = () => startOfDay(new Date()).getTime();
const getServerSnapshot = () => null;

export function useClientToday(): Date | null {
  const key = useSyncExternalStore(noopSubscribe, getTodayKey, getServerSnapshot);

  return key === null ? null : new Date(key);
}
