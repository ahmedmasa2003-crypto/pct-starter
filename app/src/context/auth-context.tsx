import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { fakeLogin, fakeRegister } from '@/mock/api';
import type { User, UserRole } from '@/mock/types';

const SESSION_STORAGE_KEY = 'pct_demo_session';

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
    AsyncStorage.getItem(SESSION_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setUser(JSON.parse(raw) as User);
        }
      })
      .catch(() => undefined)
      .finally(() => setIsLoading(false));
  }, []);

  async function persistAndSet(next: User) {
    setUser(next);
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  }

  const value: AuthContextValue = {
    user,
    isLoading,
    async logIn(email, password) {
      const loggedIn = await fakeLogin(email, password, 'student');
      await persistAndSet(loggedIn);
    },
    async logInAsDemo(role) {
      const loggedIn = await fakeLogin(`demo-${role}@pct.test`, 'demo', role);
      await persistAndSet(loggedIn);
    },
    async register(fullName, email, password, institutionJoinCode) {
      const created = await fakeRegister(fullName, email, password, institutionJoinCode);
      await persistAndSet(created);
    },
    async logOut() {
      setUser(null);
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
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
