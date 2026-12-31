import { API_ENDPOINTS } from "../constants/apiConfig.js";
import { apiRequest } from "./apiClient.js";

export async function getAdminHomepageSlots({ signal } = {}) {
  return apiRequest(API_ENDPOINTS.ADMIN_HOMEPAGE_SLOTS, {
    method: "GET",
    signal,
  });
}

export async function saveAdminHomepageSlots(slots, { signal } = {}) {
  return apiRequest(API_ENDPOINTS.ADMIN_HOMEPAGE_SLOTS, {
    method: "PUT",
    body: { slots },
    signal,
  });
}

export async function getPublicHomepage({ signal } = {}) {
  return apiRequest(API_ENDPOINTS.PUBLIC_HOMEPAGE, {
    method: "GET",
    signal,
  });
}
