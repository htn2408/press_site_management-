import { API_ENDPOINTS } from "../constants/apiConfig.js";
import { ARTICLE_CATEGORIES } from "../constants/editorData.js";
import { apiRequest } from "./apiClient.js";

let cachedCategories = null;
let inFlightPromise = null;

export async function fetchCategories({ forceRefresh = false, signal } = {}) {
  if (!forceRefresh && cachedCategories) {
    return cachedCategories;
  }

  if (!forceRefresh && inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const data = await apiRequest(API_ENDPOINTS.CATEGORIES, {
        method: "GET",
        signal,
      });
      const items = Array.isArray(data?.items) && data.items.length > 0 ? data.items : ARTICLE_CATEGORIES;
      cachedCategories = items;
      return items;
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      return cachedCategories ?? ARTICLE_CATEGORIES;
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}
