export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:5000/api";

export const AUTH_TOKEN_STORAGE_KEY = "bvh_auth_token";

export const API_ENDPOINTS = {
  AUTH_LOGIN: "/auth/login",
  AUTH_ME: "/auth/me",
  AUTH_LOGOUT: "/auth/logout",
  CATEGORIES: "/categories",
  MEDIA_UPLOAD: "/media/upload",
  MEDIA_LIST: "/media",
  CURRENT_USER: "/me",
  REPORTER_ARTICLES: "/reporter/articles",
  REPORTER_COUNTS: "/reporter/articles/counts",
  REPORTER_ARTICLE_BY_ID: (id) => `/reporter/articles/${id}`,
  REPORTER_SUBMIT: (id) => `/reporter/articles/${id}/submit`,
  REPORTER_WITHDRAW: (id) => `/reporter/articles/${id}/withdraw`,
  REPORTER_NOTES: (id) => `/reporter/articles/${id}/notes`,
  REPORTER_EDIT_REQUESTS: (id) => `/reporter/articles/${id}/edit-requests`,
  REPORTER_RESTORE: (id, revisionId) => `/reporter/articles/${id}/revisions/${revisionId}/restore`,

  ADMIN_ARTICLES: "/admin/articles",
  ADMIN_COUNTS: "/admin/articles/counts",
  ADMIN_ARTICLE_BY_ID: (id) => `/admin/articles/${id}`,
  ADMIN_APPROVE: (id) => `/admin/articles/${id}/approve`,
  ADMIN_REJECT: (id) => `/admin/articles/${id}/reject`,
  ADMIN_PUBLISH: (id) => `/admin/articles/${id}/publish`,
  ADMIN_EDIT_REQUESTS: "/admin/edit-requests",
  ADMIN_EDIT_REQUEST_RESOLVE: (id) => `/admin/edit-requests/${id}/resolve`,
  ADMIN_EDIT_REQUEST_DISMISS: (id) => `/admin/edit-requests/${id}/dismiss`,
  ADMIN_EDIT_REQUEST_RETURN_ARTICLE: (id) => `/admin/edit-requests/${id}/return-article`,
  ADMIN_HOMEPAGE_SLOTS: "/admin/homepage-slots",

  PUBLIC_HOMEPAGE: "/public/homepage",
};

export const ADMIN_POLL_INTERVAL_MS = 10_000;

export const DETAIL_POLL_INTERVAL_MS = 6_000;

export const LIST_POLL_INTERVAL_MS = 8_000;

export const ADMIN_RECONCILE_EVERY = 6;

export const IMAGE_UPLOAD_RULES = {
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,
  ALLOWED_TYPES: ["image/jpeg", "image/png", "image/webp"],
  ACCEPT_ATTR: "image/jpeg,image/png,image/webp",
};

export const AUTOSAVE_DELAY_MS = 1500;
export const RECOVERY_STORAGE_PREFIX = "bvh_draft_recovery_v1";
export const REPORTER_USER_ID = "usr_reporter_minhquan";
export const ARTICLES_SYNC_CHANNEL = "bvh_cms_articles_sync";
