import { API_ENDPOINTS } from "../constants/apiConfig.js";
import { validateImageFile } from "../utils/articleValidator.js";
import { apiRequest, ApiError } from "./apiClient.js";

export async function uploadArticleMedia(file, { signal } = {}) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const formData = new FormData();
  formData.append("file", file);

  return apiRequest(API_ENDPOINTS.MEDIA_UPLOAD, {
    method: "POST",
    body: formData,
    signal,
  });
}

export async function listArticleMedia({ page = 1, pageSize = 20, signal } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return apiRequest(`${API_ENDPOINTS.MEDIA_LIST}?${params.toString()}`, {
    method: "GET",
    signal,
  });
}
