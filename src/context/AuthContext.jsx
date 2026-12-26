import { useEffect, useMemo, useState } from "react";
import { clearSession, getAccessToken, getRefreshToken, getStoredUser, saveSession } from "../api/storage";
import {
  DEMO_MANAGER_EMAIL,
  DEMO_MANAGER_PASSWORD,
  allowDemoAutoLogin,
  shouldStartDemoSession,
  skipDemoAutoLogin,
} from "../auth/demoSession";
import { getMe, login as loginRequest, logout as logoutRequest } from "../services/authService";
import { AuthContext } from "./auth-context";

function hasStoredSession() {
  return Boolean(getRefreshToken() || getAccessToken());
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(() => hasStoredSession() || shouldStartDemoSession());

  useEffect(() => {
    let active = true;

    async function restore() {
      if (hasStoredSession()) {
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
        return;
      }

      if (!shouldStartDemoSession()) {
        if (active) setLoading(false);
        return;
      }

      try {
        const result = await loginRequest(DEMO_MANAGER_EMAIL, DEMO_MANAGER_PASSWORD);
        if (!active) return;
        saveSession(result.accessToken, result.refreshToken, result.user);
        setUser(result.user);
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
      allowDemoAutoLogin();
      saveSession(result.accessToken, result.refreshToken, result.user);
      setUser(result.user);
      return result.user;
    },
    async logout() {
      const refreshToken = getRefreshToken();
      skipDemoAutoLogin();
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
