import { create } from 'zustand';

import { loadToken } from '../services/api';
import {
  fetchMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  updateProfile as updateProfileRequest,
} from '../services/auth';
import { AuthUser, ProfileInput } from '../services/types';

type SessionStatus = 'restoring' | 'signedIn' | 'signedOut';

interface SessionState {
  user: AuthUser | null;
  status: SessionStatus;
  /** Reads a token left over from a previous run and confirms it with the API. */
  restore: () => Promise<AuthUser | null>;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<AuthUser>;
}

export const useSession = create<SessionState>((set) => ({
  user: null,
  status: 'restoring',

  restore: async () => {
    const hasToken = await loadToken();

    if (!hasToken) {
      set({ user: null, status: 'signedOut' });
      return null;
    }

    try {
      const user = await fetchMe();
      set({ user, status: 'signedIn' });
      return user;
    } catch {
      // Expired or rejected token: start clean rather than leaving a half-signed-in app.
      await logoutRequest();
      set({ user: null, status: 'signedOut' });
      return null;
    }
  },

  signIn: async (email, password) => {
    const { user } = await loginRequest(email, password);
    set({ user, status: 'signedIn' });
    return user;
  },

  signUp: async (name, email, password) => {
    const { user } = await registerRequest(name, email, password);
    set({ user, status: 'signedIn' });
    return user;
  },

  updateProfile: async (input) => {
    const user = await updateProfileRequest(input);
    set({ user, status: 'signedIn' });
    return user;
  },

  signOut: async () => {
    await logoutRequest();
    set({ user: null, status: 'signedOut' });
  },
}));

/** Hotel owners and super admins get the management screens instead of the traveller tabs. */
export const isHotelAdmin = (user: AuthUser | null): boolean =>
  user?.role === 'admin' || user?.role === 'super_admin';

/** Route to land on after a successful sign-in, based on the account's role. */
export const homeRouteFor = (user: AuthUser | null): 'AdminHome' | 'Main' =>
  isHotelAdmin(user) ? 'AdminHome' : 'Main';
