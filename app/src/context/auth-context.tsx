import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { setAuthToken } from '@/api/client';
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

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(SESSION_STORAGE_KEY), AsyncStorage.getItem(TOKEN_STORAGE_KEY)])
      .then(([rawUser, token]) => {
        if (rawUser && token) {
          setAuthToken(token);
          setUser(JSON.parse(rawUser) as User);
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
    async logOut() {
      setAuthToken(null);
      setUser(null);
      await AsyncStorage.multiRemove([SESSION_STORAGE_KEY, TOKEN_STORAGE_KEY]);
    },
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
