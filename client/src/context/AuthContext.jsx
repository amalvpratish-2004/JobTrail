import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getMe, login as loginRequest, register as registerRequest } from '../api/authService';
import { clearToken, readToken, writeToken } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const establishSession = useCallback((response) => {
    const saved = writeToken(response.token);
    if (!saved) throw new Error('Unable to save your session in browser storage.');
    setToken(response.token);
    setUser(response.user);
    return response.user;
  }, []);

  useEffect(() => {
    let active = true;
    const storedToken = readToken();
    if (!storedToken) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    getMe()
      .then((response) => {
        if (active) {
          setToken(storedToken);
          setUser(response.user);
        }
      })
      .catch(() => {
        clearToken();
        if (active) {
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials) => establishSession(await loginRequest(credentials)),
    [establishSession],
  );
  const register = useCallback(
    async (credentials) => establishSession(await registerRequest(credentials)),
    [establishSession],
  );
  const logout = useCallback(() => {
    clearToken();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
