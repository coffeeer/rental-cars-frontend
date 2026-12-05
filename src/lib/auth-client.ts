'use client';

import { API } from '@/services';
import { useAppSelector } from '@/stores/hooks';
import {
  logout,
  selectAuthReady,
  selectCurrentUser,
  setUser,
} from '@/stores/reducers/authReducer';
import { store } from '@/stores/store';

import { clearStoredUser, SessionUser, writeStoredUser } from './session';

export const setSession = (user: SessionUser) => {
  writeStoredUser(user);
  store.dispatch(setUser(user));
};

export const clearSession = () => {
  clearStoredUser();
  try {
    sessionStorage.removeItem('session-checked-at');
  } catch {
    // ignore
  }
  store.dispatch(logout());
};

/** Sign out: clear the server cookies, then the client-side info */
export const signOut = async () => {
  try {
    await API.post('auth/logout');
  } catch {
    // The access token may have expired: refresh and retry so the server can clear the session cookies
    try {
      await API.post('auth/refresh');
      await API.post('auth/logout');
    } catch {
      // Server unreachable: still sign out locally; callers always redirect
    }
  } finally {
    clearSession();
  }
};

export const useCurrentUser = () => {
  const user = useAppSelector(selectCurrentUser);
  const ready = useAppSelector(selectAuthReady);

  return { user, ready, isLoggedIn: !!user };
};
