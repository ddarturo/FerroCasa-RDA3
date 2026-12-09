import { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthModel } from '../models/auth.model.js';
import { AuthContext } from './contexts.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => AuthModel.getUser());

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('ferrocasa:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ferrocasa:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (identifier, password) => {
    const logged = await AuthModel.login(identifier, password);
    setUser(logged);
    return logged;
  }, []);

  const register = useCallback(async (payload) => {
    const created = await AuthModel.register(payload);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => {
    AuthModel.logout();
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(user && AuthModel.getToken());
  const isAdmin = Boolean(
    user &&
      (String(user.role || '').toLowerCase() === 'admin' ||
        (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === 'admin')))
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
    }),
    [user, isAuthenticated, isAdmin, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
