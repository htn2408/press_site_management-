import { API_ENDPOINTS } from "../constants/apiConfig.js";
import { apiRequest } from "./apiClient.js";
import { normalizeAuthUser } from "./authService.js";

export async function getCurrentUser({ signal } = {}) {
  const data = await apiRequest(API_ENDPOINTS.CURRENT_USER, {
    method: "GET",
    signal,
  });
  return normalizeAuthUser(data);
}
