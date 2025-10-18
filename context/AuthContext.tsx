'use client';

import React, { createContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthUser } from '@/lib/types';
import {
  getCurrentUser,
  setCurrentUser,
  login as loginStorage,
  logout as logoutStorage,
  getUsuarioByEmail,
  initializeStorage,
} from '@/lib/storage';

interface AuthContextType {
  currentUser: AuthUser | null;
  user: AuthUser | null; // Alias for currentUser
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setUser: (user: AuthUser) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    initializeStorage();
    const user = getCurrentUser();
    if (user) {
      setCurrentUserState(user);
      setIsAuthenticated(true);
    }
    setMounted(true);
  }, []);

  const login = async (email: string, password: string) => {
    const user = loginStorage(email, password);

    if (!user) {
      return { success: false, error: 'Email o contraseña incorrectos' };
    }

    setCurrentUserState(user);
    setIsAuthenticated(true);

    // Redirigir según rol
    if (user.rol === 'superadmin') {
      router.push('/superadmin');
    } else if (user.rol === 'admin') {
      router.push('/admin');
    } else if (user.rol === 'portero') {
      router.push('/portero');
    }

    return { success: true };
  };

  const logout = () => {
    setCurrentUserState(null);
    setIsAuthenticated(false);
    logoutStorage();
    router.push('/login');
  };

  const setUser = (user: AuthUser) => {
    setCurrentUserState(user);
    setIsAuthenticated(true);
    setCurrentUser(user);
  };

  if (!mounted) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ currentUser, user: currentUser, isAuthenticated, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
