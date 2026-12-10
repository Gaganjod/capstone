'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  apiClient,
  clearStoredAuth,
  getStoredTokens,
  setStoredAuth,
} from '../lib/apiClient';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'RESEARCHER' | 'ADMIN';
  studentId?: string;
  teacherId?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: Record<string, unknown>) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const { token: storedToken } = getStoredTokens();
    if (!storedToken) {
      setUser(null);
      setToken(null);
      return;
    }
    try {
      const me = await apiClient.me();
      const normalized: AuthUser = {
        id: me.id,
        name: me.name,
        email: me.email,
        role: me.role,
        studentId: me.studentId,
        teacherId: me.teacherId,
      };
      localStorage.setItem('adaptlearn_user', JSON.stringify(normalized));
      setUser(normalized);
      setToken(getStoredTokens().token);
    } catch {
      clearStoredAuth();
      setUser(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    const { token: storedToken } = getStoredTokens();
    const rawUser = localStorage.getItem('adaptlearn_user');
    if (storedToken && rawUser) {
      try {
        setUser(JSON.parse(rawUser));
        setToken(storedToken);
      } catch {
        clearStoredAuth();
      }
      refreshUser().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiClient.login(email, password);
    setStoredAuth(data.user, data.token, data.refreshToken);
    setToken(data.token);
    setUser(data.user);
    return data.user as AuthUser;
  };

  const register = async (payload: Record<string, unknown>) => {
    const data = await apiClient.register(payload);
    setStoredAuth(data.user, data.token, data.refreshToken);
    setToken(data.token);
    setUser(data.user);
    return data.user as AuthUser;
  };

  const logout = async () => {
    try {
      await apiClient.logout();
    } catch {
      // Clear local auth even if server session already expired
    } finally {
      clearStoredAuth();
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
