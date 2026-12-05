export type UserRole = 'ADMIN' | 'CAROWNER' | 'TRAVELER';

// Display info of the signed-in user. The token is NOT stored here; it lives in an httpOnly cookie.
export interface SessionUser {
  id: number;
  username: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
}

const STORAGE_KEY = 'user';

export const readStoredUser = (): SessionUser | null => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const user = raw ? JSON.parse(raw) : null;

    return user?.username ? user : null;
  } catch {
    return null;
  }
};

export const writeStoredUser = (user: SessionUser) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // localStorage may be blocked (private mode); the session still works through the cookie
  }
};

export const clearStoredUser = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};
