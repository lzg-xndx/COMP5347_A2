// Auth state: JWT in localStorage, restore session via /auth/me.
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/api.js";

const AuthContext = createContext(null);
const TOKEN_KEY = "comp5347.jwt";

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearAuth = () => {
    setTokenState("");
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
  };

  const setToken = (t) => {
    setTokenState(t);
    if (t) {
      localStorage.setItem(TOKEN_KEY, t);
    } else {
      clearAuth();
    }
  };

  const logout = () => {
    clearAuth();
    setAuthLoading(false);
  };

  const refreshUser = async (currentToken = token) => {
    if (!currentToken) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }

    setAuthLoading(true);
    try {
      const data = await api.me({ token: currentToken });
      setUser(data.user);
      return data.user;
    } catch {
      clearAuth();
      return null;
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function restoreUser() {
      if (!token) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const data = await api.me({ token });
        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        if (!cancelled) {
          clearAuth();
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    restoreUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      setToken,
      logout,
      refreshUser,
      isAuthed: Boolean(token && user),
      authLoading
    }),
    [token, user, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
