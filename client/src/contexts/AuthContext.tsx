import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  loginWithGoogle: (data: { credential?: string; accessToken?: string; email?: string; name?: string; googleId?: string; picture?: string }) => Promise<any>;
  logout: () => void;
  isAdmin: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(res => {
          if (res.data.success) {
            setUser(res.data.data.user || res.data.data);
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('token', res.data.data.token);
      localStorage.setItem('refreshToken', res.data.data.refreshToken);
      setUser(res.data.data.user || res.data.data);
    } else {
      throw new Error(res.data.error?.message || 'Login failed');
    }
  };

  const register = async (data: { name: string; email: string; phone: string; password: string }) => {
    const res = await api.post('/auth/register', data);
    if (res.data.success) {
      localStorage.setItem('token', res.data.data.token);
      localStorage.setItem('refreshToken', res.data.data.refreshToken);
      setUser(res.data.data.user || res.data.data);
    } else {
      throw new Error(res.data.error?.message || 'Registration failed');
    }
  };

  const loginWithGoogle = async (googleData: { credential?: string; accessToken?: string; email?: string; name?: string; googleId?: string; picture?: string }) => {
    const res = await api.post('/auth/google', googleData);
    if (res.data.success) {
      localStorage.setItem('token', res.data.data.token);
      localStorage.setItem('refreshToken', res.data.data.refreshToken);
      const userData = res.data.data.user || res.data.data;
      setUser(userData);
      return userData;
    } else {
      throw new Error(res.data.error?.message || 'Google sign-in failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  const adminRoles = ['SUPER_ADMIN', 'TEMPLE_ADMIN', 'BOOKING_MANAGER', 'CONTENT_EDITOR', 'FINANCE_VIEWER', 'GALLERY_MANAGER', 'STAFF_VERIFIER'];
  const isAdmin = user ? adminRoles.includes(user.role) : false;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, isAdmin, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;