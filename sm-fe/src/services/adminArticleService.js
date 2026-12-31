import { API_ENDPOINTS } from "../constants/apiConfig.js";
import {
  normalizeArticleDetail,
  normalizeEditorListItem,
  normalizeEditRequest,
} from "../utils/articleMapper.js";
import { apiRequest } from "./apiClient.js";

export async function listAdminArticles({
  status = "all",
  categoryId = "all",
  search = "",
  sortBy = "newest",
  since = null,
  signal,
} = {}) {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  if (categoryId && categoryId !== "all") params.set("categoryId", categoryId);
  if (search.trim()) params.set("search", search.trim());
  if (sortBy) params.set("sortBy", sortBy);
  if (since) params.set("since", since);

  const query = params.toString();
  const path = query ? `${API_ENDPOINTS.ADMIN_ARTICLES}?${query}` : API_ENDPOINTS.ADMIN_ARTICLES;
  const data = await apiRequest(path, { method: "GET", headers: undefined, signal });

  return Array.isArray(data?.items) ? data.items.map(normalizeEditorListItem) : [];
}

export async function getAdminCounts({ signal } = {}) {
  const data = await apiRequest(API_ENDPOINTS.ADMIN_COUNTS, {
    method: "GET",
    headers: undefined,
    signal,
  });
  return {
    total: Number(data?.total ?? 0),
    pending: Number(data?.pending ?? 0),
    approved: Number(data?.approved ?? 0),
    returned: Number(data?.returned ?? 0),
    published: Number(data?.published ?? 0),
    pendingReview: Number(data?.pendingReview ?? 0),
    openEditRequests: Number(data?.openEditRequests ?? 0),
  };
}

export async function getAdminArticleById(id, { signal } = {}) {
  if (!id) return null;
  const data = await apiRequest(API_ENDPOINTS.ADMIN_ARTICLE_BY_ID(id), {
    method: "GET",
    headers: undefined,
    signal,
  });
  return normalizeArticleDetail(data);
}

export async function saveAdminArticle(
  id,
  article,
  { editorialNote = "", correction = "", expectedVersion = null, signal } = {}
) {
  const body = {
    title: article?.title ?? "",
    slug: article?.slug ?? "",
    sapo: article?.sapo ?? "",
    categoryId: article?.categoryId || null,
    subCategoryId: article?.subCategoryId || null,
    priority: article?.priority || "normal",
    coverImage: article?.coverImage?.url
      ? {
          mediaId: article.coverImage.mediaId ?? null,
          url: article.coverImage.url,
          caption: article.coverImage.caption || "",
          credit: article.coverImage.credit || "",
          alt: article.coverImage.alt || "",
        }
      : null,
    contentJson:
      article?.contentJson && typeof article.contentJson === "object"
        ? article.contentJson
        : { type: "doc", content: [{ type: "paragraph" }] },
    contentHtml: article?.contentHtml ?? "",
    seo: {
      metaTitle: article?.seo?.metaTitle?.trim() || null,
      metaDescription: article?.seo?.metaDescription?.trim() || null,
      ogImageUrl: article?.seo?.ogImageUrl || null,
      tags: Array.isArray(article?.seo?.tags) ? article.seo.tags : [],
    },
    editorialNote: String(editorialNote || "").trim(),
    correction: String(correction || "").trim(),
  };

  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }

  const updated = await apiRequest(API_ENDPOINTS.ADMIN_ARTICLE_BY_ID(id), {
    method: "PUT",
    headers: undefined,
    body,
    signal,
  });
  return normalizeArticleDetail(updated);
}

export async function approveArticleById(id, { noteText = "", expectedVersion = null, signal } = {}) {
  const body = { noteText: String(noteText || "").trim() };
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const approved = await apiRequest(API_ENDPOINTS.ADMIN_APPROVE(id), {
    method: "POST",
    headers: undefined,
    body,
    signal,
  });
  return normalizeArticleDetail(approved);
}

export async function rejectArticleById(id, { noteText = "", expectedVersion = null, signal } = {}) {
  const body = { noteText: String(noteText || "").trim() };
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const rejected = await apiRequest(API_ENDPOINTS.ADMIN_REJECT(id), {
    method: "POST",
    headers: undefined,
    body,
    signal,
  });
  return normalizeArticleDetail(rejected);
}

export async function publishArticleById(id, { expectedVersion = null, signal } = {}) {
  const body = {};
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const published = await apiRequest(API_ENDPOINTS.ADMIN_PUBLISH(id), {
    method: "POST",
    headers: undefined,
    body,
    signal,
  });
  return normalizeArticleDetail(published);
}

export async function listAdminEditRequests({ status = "open", search = "", signal } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();
  const path = query
    ? `${API_ENDPOINTS.ADMIN_EDIT_REQUESTS}?${query}`
    : API_ENDPOINTS.ADMIN_EDIT_REQUESTS;

  const data = await apiRequest(path, { method: "GET", headers: undefined, signal });
  return Array.isArray(data?.items) ? data.items.map(normalizeEditRequest) : [];
}

export async function resolveAdminEditRequest(requestId, { resolutionNote = "", signal } = {}) {
  const updated = await apiRequest(API_ENDPOINTS.ADMIN_EDIT_REQUEST_RESOLVE(requestId), {
    method: "POST",
    headers: undefined,
    body: { resolutionNote: String(resolutionNote || "").trim() },
    signal,
  });
  return normalizeEditRequest(updated);
}

export async function dismissAdminEditRequest(requestId, { resolutionNote = "", signal } = {}) {
  const updated = await apiRequest(API_ENDPOINTS.ADMIN_EDIT_REQUEST_DISMISS(requestId), {
    method: "POST",
    headers: undefined,
    body: { resolutionNote: String(resolutionNote || "").trim() },
    signal,
  });
  return normalizeEditRequest(updated);
}

export async function returnArticleFromEditRequest(
  requestId,
  { resolutionNote = "", signal } = {}
) {
  const updated = await apiRequest(API_ENDPOINTS.ADMIN_EDIT_REQUEST_RETURN_ARTICLE(requestId), {
    method: "POST",
    headers: undefined,
    body: { resolutionNote: String(resolutionNote || "").trim() },
    signal,
  });
  return normalizeEditRequest(updated);
}
