import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AUTH_TOKEN_STORAGE_KEY } from "../constants/apiConfig.js";
import {
  clearStoredAuthToken,
  fetchAuthMe,
  getStoredAuthToken,
  loginWithPassword,
  logoutSession,
} from "../services/authService.js";
import { AuthContext } from "./authContextValue.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredAuthToken()));
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const refreshUser = useCallback(async () => {
    const token = getStoredAuthToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setError("");

    try {
      const profile = await fetchAuthMe({ signal: controller.signal });
      setUser(profile);
      return profile;
    } catch (err) {
      if (err?.name === "AbortError") return null;
      if (err?.status === 401 || err?.status === 403) {
        clearStoredAuthToken();
        setUser(null);
      } else {
        setError(err?.message || "Không thể xác thực phiên đăng nhập");
      }
      return null;
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refreshUser();
    return () => abortRef.current?.abort();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredAuthToken();
      setUser(null);
      setIsLoading(false);
    };

    const handleStorage = (event) => {
      if (event.key === AUTH_TOKEN_STORAGE_KEY && !event.newValue) {
        setUser(null);
        setIsLoading(false);
      }
    };

    window.addEventListener("bvh:auth-unauthorized", handleUnauthorized);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("bvh:auth-unauthorized", handleUnauthorized);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setError("");
    const result = await loginWithPassword({ email, password });
    setUser(result.user);
    setIsLoading(false);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setUser(null);
    setError("");
    setIsLoading(false);
  }, []);

  const value = useMemo(() => {
    const role = user?.role || "";
    return {
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      error,
      login,
      logout,
      refreshUser,
      isReporter: role === "reporter",
      isEditor: role === "editor",
      isAdminManager: role === "managing_editor" || role === "admin",
    };
  }, [user, isLoading, error, login, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
