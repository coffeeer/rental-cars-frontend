'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useEffect, useState } from 'react';
import { Provider } from 'react-redux';

import { makeQueryClient } from '@/lib/query';

import { readStoredUser, SessionUser, writeStoredUser } from '@/lib/session';
import { API } from '@/services';

import { setUser } from './reducers/authReducer';
import { hydrateCart, loadCartItems } from './reducers/cartReducer';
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
  // One QueryClient per browser (created in state so it isn't shared across SSR requests)
  const [queryClient] = useState(makeQueryClient);

  // Load the session + cart after mount so server and client HTML match (no hydration errors)
  useEffect(() => {
    const storedUser = readStoredUser();

    store.dispatch(setUser(storedUser));
    store.dispatch(hydrateCart(loadCartItems()));

    // Re-sync with the server (the session may have been revoked, the role may have changed),
    // but at most once every 5 minutes per tab so the API isn't called on every page load
    if (storedUser && shouldRecheckSession()) {
      API.get('auth/me')
        .then(async ({ data }) => {
          markSessionChecked();
          const user: SessionUser = { ...storedUser, ...data };

          // Role changed (e.g. just approved as an owner): reissue the token so the proxy routes by the new role
          if (data.role !== storedUser.role) await API.post('auth/refresh').catch(() => undefined);

          writeStoredUser(user);
          store.dispatch(setUser(user));
        })
        .catch(() => {
          // the interceptor already cleared the session when refresh failed
        });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>{children}</Provider>
    </QueryClientProvider>
  );
}

export default Providers;
