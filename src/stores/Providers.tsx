'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useEffect, useState } from 'react';
import { Provider } from 'react-redux';

import { makeQueryClient } from '@/lib/query';

import { readStoredUser, SessionUser, writeStoredUser } from '@/lib/session';
import { API } from '@/services';

import { setUser } from './reducers/authReducer';
import { CART_STORAGE_KEY, hydrateCart, loadCartItems } from './reducers/cartReducer';
import { store } from './store';

const SESSION_CHECK_KEY = 'session-checked-at';
const SESSION_CHECK_INTERVAL_MS = 5 * 60 * 1000;

const shouldRecheckSession = () => {
  try {
    return Date.now() - Number(sessionStorage.getItem(SESSION_CHECK_KEY) ?? 0) > SESSION_CHECK_INTERVAL_MS;
  } catch {
    return true;
  }
};

const markSessionChecked = () => {
  try {
    sessionStorage.setItem(SESSION_CHECK_KEY, String(Date.now()));
  } catch {
    // ignore
  }
};

function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  useEffect(() => {
    const storedUser = readStoredUser();

    store.dispatch(setUser(storedUser));
    store.dispatch(hydrateCart(loadCartItems()));

    // Also runs without a stored user: the cookie session may still be valid (e.g. localStorage blocked).
    if (shouldRecheckSession()) {
      API.get('auth/me')
        .then(async ({ data }) => {
          const user: SessionUser = { ...(storedUser ?? {}), ...data };

          if (storedUser && data.role !== storedUser.role) await API.post('auth/refresh').catch(() => undefined);

          writeStoredUser(user);
          store.dispatch(setUser(user));
        })
        .catch(() => undefined)
        .finally(markSessionChecked);
    }
  }, []);

  // The cart changed in another tab: reload it so this tab doesn't overwrite it
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) store.dispatch(hydrateCart(loadCartItems()));
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>{children}</Provider>
    </QueryClientProvider>
  );
}

export default Providers;
