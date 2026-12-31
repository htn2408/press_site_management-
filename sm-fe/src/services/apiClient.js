import { API_BASE_URL, API_ENDPOINTS, AUTH_TOKEN_STORAGE_KEY } from "../constants/apiConfig.js";

export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message || "Đã xảy ra lỗi khi kết nối máy chủ");
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, { method = "GET", body, signal, headers = {} } = {}) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = { ...headers };
  if (!isFormData && body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let token = null;
  try {
    token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    token = null;
  }
  if (token && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
    throw new ApiError(0, "Không thể kết nối tới máy chủ tòa soạn. Dữ liệu đang được giữ tạm trên máy.");
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && path !== API_ENDPOINTS.AUTH_LOGIN) {
      try {
        window.dispatchEvent(new CustomEvent("bvh:auth-unauthorized"));
      } catch {
      }
    }
    const message =
      data?.error ||
      data?.message ||
      (response.status === 401
        ? "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại (bài viết đang giữ tạm trên máy)"
        : response.status === 413
          ? "Dung lượng dữ liệu bài viết vượt quá giới hạn cho phép"
          : `Yêu cầu thất bại (mã ${response.status})`);
    throw new ApiError(response.status, message, data?.details ?? null);
  }

  return data;
}
