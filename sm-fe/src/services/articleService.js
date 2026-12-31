import { API_ENDPOINTS } from "../constants/apiConfig.js";
import { createEmptyArticle } from "../constants/editorData.js";
import {
  toSaveArticlePayload,
  normalizeArticleDetail,
  normalizeArticleListItem,
  normalizeNote,
  normalizeEditRequest,
} from "../utils/articleMapper.js";
import { apiRequest } from "./apiClient.js";

export async function listReporterArticles({
  status = "all",
  categoryId = "all",
  search = "",
  sortBy = "newest",
  signal,
} = {}) {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  if (categoryId && categoryId !== "all") params.set("categoryId", categoryId);
  if (search.trim()) params.set("search", search.trim());
  if (sortBy) params.set("sortBy", sortBy);

  const query = params.toString();
  const path = query ? `${API_ENDPOINTS.REPORTER_ARTICLES}?${query}` : API_ENDPOINTS.REPORTER_ARTICLES;
  const data = await apiRequest(path, { method: "GET", signal });

  return Array.isArray(data?.items) ? data.items.map(normalizeArticleListItem) : [];
}

export async function getSidebarCounts({ signal } = {}) {
  const data = await apiRequest(API_ENDPOINTS.REPORTER_COUNTS, { method: "GET", signal });
  return {
    myArticles: Number(data?.myArticles ?? 0),
    draft: Number(data?.draft ?? 0),
    needsRevision: Number(data?.needsRevision ?? 0),
    pending: Number(data?.pending ?? 0),
    approved: Number(data?.approved ?? 0),
    pendingReview: Number(data?.pendingReview ?? 0),
    published: Number(data?.published ?? 0),
  };
}

export async function getReporterArticleById(id, { signal } = {}) {
  if (!id) return createEmptyArticle();
  const data = await apiRequest(API_ENDPOINTS.REPORTER_ARTICLE_BY_ID(id), {
    method: "GET",
    signal,
  });
  return normalizeArticleDetail(data) ?? createEmptyArticle();
}

export async function saveReporterArticle(
  article,
  { saveType = "manual", expectedVersion = null, forceOverwrite = false, signal } = {}
) {
  const payload = toSaveArticlePayload(article, {
    saveType,
    expectedVersion: article?.id ? (expectedVersion ?? article.version ?? null) : null,
    forceOverwrite,
  });

  if (article?.id) {
    const updated = await apiRequest(API_ENDPOINTS.REPORTER_ARTICLE_BY_ID(article.id), {
      method: "PUT",
      body: payload,
      signal,
    });
    return normalizeArticleDetail(updated);
  }

  const created = await apiRequest(API_ENDPOINTS.REPORTER_ARTICLES, {
    method: "POST",
    body: payload,
    signal,
  });
  return normalizeArticleDetail(created);
}

export async function submitArticleById(id, { noteText = "", expectedVersion = null, signal } = {}) {
  const body = { noteText };
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const submitted = await apiRequest(API_ENDPOINTS.REPORTER_SUBMIT(id), {
    method: "POST",
    body,
    signal,
  });
  return normalizeArticleDetail(submitted);
}

export async function withdrawArticleById(id, { expectedVersion = null, signal } = {}) {
  const body = {};
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const withdrawn = await apiRequest(API_ENDPOINTS.REPORTER_WITHDRAW(id), {
    method: "POST",
    body,
    signal,
  });
  return normalizeArticleDetail(withdrawn);
}

export async function deleteDraftArticle(id, { signal } = {}) {
  return apiRequest(API_ENDPOINTS.REPORTER_ARTICLE_BY_ID(id), {
    method: "DELETE",
    signal,
  });
}

export async function addInternalNoteById(id, content, { signal } = {}) {
  const created = await apiRequest(API_ENDPOINTS.REPORTER_NOTES(id), {
    method: "POST",
    body: { content: String(content || "").trim() },
    signal,
  });
  return normalizeNote(created);
}

export async function createEditRequestById(id, reason, { signal } = {}) {
  const created = await apiRequest(API_ENDPOINTS.REPORTER_EDIT_REQUESTS(id), {
    method: "POST",
    body: { reason: String(reason || "").trim() },
    signal,
  });
  return normalizeEditRequest(created);
}

export async function restoreArticleRevisionById(
  articleId,
  revisionId,
  { expectedVersion = null, signal } = {}
) {
  const body = {};
  if (expectedVersion !== null && expectedVersion !== undefined) {
    body.expectedVersion = expectedVersion;
  }
  const restored = await apiRequest(API_ENDPOINTS.REPORTER_RESTORE(articleId, revisionId), {
    method: "POST",
    body,
    signal,
  });
  return normalizeArticleDetail(restored);
}
