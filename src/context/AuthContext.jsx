import { useEffect, useMemo, useState } from "react";
import { clearSession, getAccessToken, getRefreshToken, getStoredUser, saveSession } from "../api/storage";
import { getMe, login as loginRequest, logout as logoutRequest } from "../services/authService";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(() => Boolean(getRefreshToken() || getAccessToken()));

  useEffect(() => {
    let active = true;

    async function restore() {
      if (!getRefreshToken() && !getAccessToken()) {
        return;
      }

      try {
        const current = await getMe();
        if (!active) return;
        setUser(current);
        saveSession(getAccessToken(), getRefreshToken(), current);
      } catch {
        if (!active) return;
        clearSession();
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restore();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(email, password) {
      const result = await loginRequest(email, password);
      saveSession(result.accessToken, result.refreshToken, result.user);
      setUser(result.user);
      return result.user;
    },
    async logout() {
      const refreshToken = getRefreshToken();
      try {
        if (refreshToken) {
          await logoutRequest(refreshToken);
        }
      } finally {
        clearSession();
        setUser(null);
      }
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
