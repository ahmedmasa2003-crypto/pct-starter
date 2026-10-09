import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { isTokenValid, setAuthToken, setUnauthorizedHandler } from '@/api/client';
import { fakeLogin, fakeLoginAsDemo, fakeRegister } from '@/mock/api';
import type { User, UserRole } from '@/mock/types';

const SESSION_STORAGE_KEY = 'pct_demo_session';
const TOKEN_STORAGE_KEY = 'pct_demo_token';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  logIn: (email: string, password: string) => Promise<void>;
  logInAsDemo: (role: UserRole) => Promise<void>;
  register: (
    fullName: string,
    email: string,
    password: string,
    institutionJoinCode?: string,
  ) => Promise<void>;
  logOut: () => Promise<void>;
  updateUser: (next: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logOut = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    await AsyncStorage.multiRemove([SESSION_STORAGE_KEY, TOKEN_STORAGE_KEY]);
  }, []);

  // A 401 from any API call (expired token, token from a different/old
  // session, etc.) clears the session the same way logOut() does, which
  // sends the user back to the login screen via the auth-gated navigator.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [logOut]);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(SESSION_STORAGE_KEY), AsyncStorage.getItem(TOKEN_STORAGE_KEY)])
      .then(([rawUser, token]) => {
        // Rejects anything that isn't a well-formed, unexpired JWT — this is
        // what clears a stale token left over from the old demo mode (which
        // stored a session with no real token at all) and any genuinely
        // expired token, before the app ever tries to use it.
        if (rawUser && isTokenValid(token)) {
          setAuthToken(token);
          setUser(JSON.parse(rawUser) as User);
        } else {
          void AsyncStorage.multiRemove([SESSION_STORAGE_KEY, TOKEN_STORAGE_KEY]);
        }
      })
      .catch(() => undefined)
      .finally(() => setIsLoading(false));
  }, []);

  async function persistAndSet(nextUser: User, token: string) {
    setAuthToken(token);
    setUser(nextUser);
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextUser));
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
  }

  const value: AuthContextValue = {
    user,
    isLoading,
    async logIn(email, password) {
      const { user: loggedIn, token } = await fakeLogin(email, password);
      await persistAndSet(loggedIn, token);
    },
    async logInAsDemo(role) {
      const { user: loggedIn, token } = await fakeLoginAsDemo(role);
      await persistAndSet(loggedIn, token);
    },
    async register(fullName, email, password, institutionJoinCode) {
      const { user: created, token } = await fakeRegister(fullName, email, password, institutionJoinCode);
      await persistAndSet(created, token);
    },
    logOut,
    updateUser(next) {
      setUser(next);
      void AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
