import { BadRequestError } from "../errors/AppErrors.js";
import { createEmptyTiptapDoc } from "../utils/slugify.js";
import {
  sanitizeArticleHtml,
  sanitizeTiptapJson,
  sanitizeExternalImageUrl,
} from "../utils/htmlSanitizer.js";

const ALLOWED_PRIORITIES = new Set(["normal", "urgent"]);
const ALLOWED_REPORTER_SAVE_TYPES = new Set(["auto", "manual"]);
const ALLOWED_EDITOR_SAVE_TYPES = new Set(["auto", "manual", "editorial"]);
const ALLOWED_STATUS_FILTERS = new Set([
  "all",
  "draft",
  "needs_revision",
  "pending",
  "approved",
  "scheduled",
  "published",
  "archived",
]);
const ALLOWED_SORTS = new Set(["newest", "oldest", "views"]);

export function parseOptionalVersion(rawVersion) {
  if (rawVersion === undefined || rawVersion === null || rawVersion === "") {
    return null;
  }
  const num = Number(rawVersion);
  if (!Number.isInteger(num) || num < 1) {
    throw new BadRequestError("Tham số phiên bản (expectedVersion) không hợp lệ");
  }
  return num;
}

export function validateSaveArticlePayload(body, { allowEditorial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new BadRequestError("Dữ liệu bài viết gửi lên không hợp lệ");
  }

  const allowedSaveTypes = allowEditorial ? ALLOWED_EDITOR_SAVE_TYPES : ALLOWED_REPORTER_SAVE_TYPES;
  const saveType = body.saveType === undefined ? "manual" : String(body.saveType);
  if (!allowedSaveTypes.has(saveType)) {
    throw new BadRequestError(
      allowEditorial
        ? "Loại lưu bài không hợp lệ (chỉ nhận 'auto', 'manual' hoặc 'editorial')"
        : "Loại lưu bài không hợp lệ (chỉ nhận 'auto' hoặc 'manual')"
    );
  }

  const priority = body.priority === undefined ? "normal" : String(body.priority);
  if (!ALLOWED_PRIORITIES.has(priority)) {
    throw new BadRequestError("Mức độ ưu tiên không hợp lệ (chỉ nhận 'normal' hoặc 'urgent')");
  }

  const expectedVersion = parseOptionalVersion(body.expectedVersion);
  const forceOverwrite = Boolean(body.forceOverwrite);

  const title = body.title === undefined || body.title === null ? "" : String(body.title).trim();
  if (title.length > 300) {
    throw new BadRequestError("Tiêu đề bài viết không được vượt quá 300 ký tự");
  }

  const slug = body.slug === undefined || body.slug === null ? "" : String(body.slug).trim();
  if (slug.length > 160) {
    throw new BadRequestError("Đường dẫn (slug) không được vượt quá 160 ký tự");
  }

  const sapo = body.sapo === undefined || body.sapo === null ? "" : String(body.sapo).trim();
  const categoryId = body.categoryId ? String(body.categoryId).trim() : null;
  const subCategoryId = body.subCategoryId ? String(body.subCategoryId).trim() : null;

  const rawPenName = body.penName ?? body.author?.penName ?? "";
  const penName = String(rawPenName).trim().slice(0, 120);

  const rawCoAuthors = body.coAuthors ?? body.author?.coAuthors ?? "";
  const coAuthors = String(rawCoAuthors).trim().slice(0, 255);

  let coverImage = null;
  if (body.coverImage && typeof body.coverImage === "object") {
    const rawUrl = String(body.coverImage.url || "").trim();
    if (rawUrl) {
      const safeUrl = sanitizeExternalImageUrl(rawUrl, "ảnh đại diện");
      coverImage = {
        mediaId: body.coverImage.mediaId ? String(body.coverImage.mediaId).trim() : null,
        url: safeUrl,
        caption: String(body.coverImage.caption || "").trim(),
        credit: String(body.coverImage.credit || "").trim(),
        alt: String(body.coverImage.alt || "").trim(),
      };
    }
  }

  const rawHtml =
    body.contentHtml === undefined || body.contentHtml === null ? "" : String(body.contentHtml);
  const contentHtml = sanitizeArticleHtml(rawHtml);

  let contentJson = createEmptyTiptapDoc();
  if (body.contentJson !== undefined && body.contentJson !== null) {
    if (typeof body.contentJson !== "object" || Array.isArray(body.contentJson)) {
      throw new BadRequestError("Trường contentJson phải là đối tượng ProseMirror JSON hợp lệ");
    }
    contentJson = sanitizeTiptapJson(body.contentJson);
  }

  const rawSeo = body.seo && typeof body.seo === "object" ? body.seo : {};
  const metaTitle = rawSeo.metaTitle ? String(rawSeo.metaTitle).trim().slice(0, 160) : null;
  const metaDescription = rawSeo.metaDescription
    ? String(rawSeo.metaDescription).trim().slice(0, 320)
    : null;
  const ogImageUrl = rawSeo.ogImageUrl
    ? sanitizeExternalImageUrl(String(rawSeo.ogImageUrl).trim(), "ảnh chia sẻ MXH")
    : null;

  const rawTags = Array.isArray(rawSeo.tags) ? rawSeo.tags : Array.isArray(body.tags) ? body.tags : [];
  const seenTagKeys = new Set();
  const tags = [];
  for (const rawTag of rawTags) {
    const cleaned = String(rawTag || "").trim().slice(0, 80);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seenTagKeys.has(key)) continue;
    seenTagKeys.add(key);
    tags.push(cleaned);
    if (tags.length >= 15) break;
  }

  return {
    saveType,
    priority,
    expectedVersion,
    forceOverwrite,
    title,
    slug,
    sapo,
    categoryId,
    subCategoryId,
    penName,
    coAuthors,
    coverImage,
    contentJson,
    contentHtml,
    seo: {
      metaTitle,
      metaDescription,
      ogImageUrl,
    },
    tags,
  };
}

export function validateSubmitPayload(body) {
  if (!body || typeof body !== "object") {
    return { noteText: "", expectedVersion: null };
  }
  const noteText = body.noteText ? String(body.noteText).trim() : "";
  if (noteText.length > 2000) {
    throw new BadRequestError("Ghi chú gửi kèm không được vượt quá 2000 ký tự");
  }
  const expectedVersion = parseOptionalVersion(body.expectedVersion);
  return { noteText, expectedVersion };
}

export function validateActionVersionPayload(body) {
  if (!body || typeof body !== "object") {
    return { expectedVersion: null };
  }
  return { expectedVersion: parseOptionalVersion(body.expectedVersion) };
}

export function validateNotePayload(body) {
  if (!body || typeof body !== "object") {
    throw new BadRequestError("Vui lòng nhập nội dung ghi chú");
  }
  const content = String(body.content || "").trim();
  if (!content) {
    throw new BadRequestError("Nội dung ghi chú không được để trống");
  }
  if (content.length > 2000) {
    throw new BadRequestError("Nội dung ghi chú không được vượt quá 2000 ký tự");
  }
  return { content };
}

export function validateListQuery(query) {
  const status = query.status ? String(query.status).trim() : "all";
  if (!ALLOWED_STATUS_FILTERS.has(status)) {
    throw new BadRequestError("Tham số lọc trạng thái bài viết không hợp lệ");
  }

  const sortBy = query.sortBy ? String(query.sortBy).trim() : "newest";
  if (!ALLOWED_SORTS.has(sortBy)) {
    throw new BadRequestError("Tham số sắp xếp không hợp lệ");
  }

  const categoryId = query.categoryId ? String(query.categoryId).trim() : "all";
  const search = query.search ? String(query.search).trim() : "";

  return { status, categoryId, search, sortBy };
}

export function validatePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(query.pageSize, 10) || 20));
  return { page, pageSize };
}
