import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { saveToken, clearToken, getToken } from '../api/client';
import { getMe } from '../api/auth';
import { getErrorMessage } from '../api/errors';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  // Server unreachable: keep the token and offer a retry, don't log out.
  const [connectionError, setConnectionError] = useState('');

  const bootstrap = useCallback(async () => {
    setIsLoading(true);
    setConnectionError('');
    try {
      const token = getToken();
      if (!token) {
        setUser(null);
        return;
      }
      const me = await getMe();
      setUser(me);
    } catch (err) {
      if ([401, 403].includes(err?.response?.status)) {
        clearToken();
        setUser(null);
      } else {
        setConnectionError(getErrorMessage(err, 'Could not reach the server.'));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!connectionError) return undefined;
    window.addEventListener('online', bootstrap);
    return () => window.removeEventListener('online', bootstrap);
  }, [connectionError, bootstrap]);

  // Fired by api/client.js on any 401 (expired/invalid token).
  useEffect(() => {
    const handleForcedLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, []);

  const login = useCallback(
    async (accessToken) => {
      saveToken(accessToken);
      await bootstrap();
    },
    [bootstrap]
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  // Re-fetch the profile without flipping isLoading: that swaps the whole
  // app for the loading screen and remounts the current screen (losing,
  // e.g., the profile screen's "Saved" message).
  const refreshUser = useCallback(async () => {
    const me = await getMe();
    setUser(me);
    return me;
  }, []);

  const value = {
    isLoading,
    connectionError,
    user,
    login,
    logout,
    refreshUser,
    retry: bootstrap,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
