import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  const persist = useCallback((nextUser, token) => {
    if (token) localStorage.setItem('token', token);
    if (nextUser) {
      localStorage.setItem('user', JSON.stringify(nextUser));
      setUser(nextUser);
    }
  }, []);

  const persistUser = useCallback((nextUser) => {
    if (!nextUser) return;
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const { data } = await api.get('/user');
      const nextUser = data.data ?? data;
      persist(nextUser);
      return nextUser;
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password });
    persist(data.user?.data ?? data.user, data.token);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const isAdmin = !!user?.is_admin || user?.role?.slug === 'admin';

  const hasPermission = useCallback(
    (permission) => {
      if (isAdmin) return true;
      const permissions = user?.role?.permissions ?? [];
      return permissions.some((p) => p.name === permission);
    },
    [isAdmin, user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      refreshUser,
      persistUser,
      isAdmin,
      hasPermission,
    }),
    [user, loading, isAdmin, hasPermission, refreshUser, persistUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
