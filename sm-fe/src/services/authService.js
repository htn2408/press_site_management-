import { API_ENDPOINTS, AUTH_TOKEN_STORAGE_KEY } from "../constants/apiConfig.js";
import { apiRequest } from "./apiClient.js";

export function normalizeAuthUser(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: raw.id ?? "",
    fullName: raw.fullName ?? "",
    penName: raw.penName ?? "",
    displayName: raw.displayName || raw.fullName || "",
    email: raw.email ?? "",
    role: raw.role ?? "reporter",
    roleLabel: raw.roleLabel ?? "",
    avatarUrl: raw.avatarUrl ?? null,
    assignedCategories: Array.isArray(raw.assignedCategories) ? raw.assignedCategories : [],
  };
}

export function getStoredAuthToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
  }
}

export function clearStoredAuthToken() {
  setStoredAuthToken("");
}

export function getDefaultRouteForRole(role) {
  if (role === "editor" || role === "managing_editor" || role === "admin") {
    return "/admin";
  }
  return "/reporters";
}

export async function loginWithPassword({ email, password, signal } = {}) {
  const data = await apiRequest(API_ENDPOINTS.AUTH_LOGIN, {
    method: "POST",
    body: {
      email: String(email || "").trim(),
      password: String(password || ""),
    },
    signal,
  });

  const token = data?.accessToken || data?.token || "";
  if (token) {
    setStoredAuthToken(token);
  }

  return {
    token,
    expiresIn: data?.expiresIn ?? null,
    user: normalizeAuthUser(data?.user),
  };
}

export async function fetchAuthMe({ signal } = {}) {
  const data = await apiRequest(API_ENDPOINTS.AUTH_ME, {
    method: "GET",
    signal,
  });
  return normalizeAuthUser(data);
}

export async function logoutSession() {
  try {
    if (getStoredAuthToken()) {
      await apiRequest(API_ENDPOINTS.AUTH_LOGOUT, { method: "POST" });
    }
  } catch {
  } finally {
    clearStoredAuthToken();
  }
}
