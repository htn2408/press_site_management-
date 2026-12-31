import { formatClockTime, formatRelativeTime } from "./slugify.js";
import { evaluatePreFlightChecklist } from "./articleValidator.js";

export function toSaveArticlePayload(
  article,
  { saveType = "manual", expectedVersion = null, forceOverwrite = false } = {}
) {
  const safe = article ?? {};
  const payload = {
    saveType,
    priority: safe.priority || "normal",
    forceOverwrite,
    title: safe.title ?? "",
    slug: safe.slug ?? "",
    sapo: safe.sapo ?? "",
    categoryId: safe.categoryId || null,
    subCategoryId: safe.subCategoryId || null,
    penName: safe.author?.penName ?? "",
    coAuthors: safe.author?.coAuthors ?? "",
    coverImage: safe.coverImage?.url
      ? {
          mediaId: safe.coverImage.mediaId ?? null,
          url: safe.coverImage.url,
          caption: safe.coverImage.caption || "",
          credit: safe.coverImage.credit || "",
          alt: safe.coverImage.alt || "",
        }
      : null,
    contentJson:
      safe.contentJson && typeof safe.contentJson === "object"
        ? safe.contentJson
        : { type: "doc", content: [{ type: "paragraph" }] },
    contentHtml: safe.contentHtml ?? "",
    seo: {
      metaTitle: safe.seo?.metaTitle?.trim() || null,
      metaDescription: safe.seo?.metaDescription?.trim() || null,
      ogImageUrl: safe.seo?.ogImageUrl || null,
      tags: Array.isArray(safe.seo?.tags) ? safe.seo.tags : [],
    },
  };

  if (expectedVersion !== null && expectedVersion !== undefined) {
    payload.expectedVersion = expectedVersion;
  }

  return payload;
}

export function normalizeNote(note) {
  return {
    ...note,
    timeLabel: note.timeLabel || formatClockTime(note.createdAt) || formatRelativeTime(note.createdAt),
  };
}

export function normalizeRevision(rev) {
  return {
    ...rev,
    timeLabel: rev.timeLabel || formatClockTime(rev.createdAt) || "",
  };
}

export function normalizeCorrection(row) {
  return {
    ...row,
    timeLabel: row.timeLabel || formatClockTime(row.createdAt) || formatRelativeTime(row.createdAt),
  };
}

export function normalizeEditRequest(req) {
  return {
    ...req,
    timeLabel: req.timeLabel || formatRelativeTime(req.createdAt) || formatClockTime(req.createdAt),
    resolvedTimeLabel: req.resolvedAt ? formatRelativeTime(req.resolvedAt) : "",
  };
}

export function normalizeArticleDetail(raw) {
  if (!raw) return null;
  const notes = Array.isArray(raw.internalNotes) ? raw.internalNotes.map(normalizeNote) : [];
  const revisions = Array.isArray(raw.revisions) ? raw.revisions.map(normalizeRevision) : [];
  const corrections = Array.isArray(raw.corrections) ? raw.corrections.map(normalizeCorrection) : [];
  const editRequests = Array.isArray(raw.editRequests)
    ? raw.editRequests.map(normalizeEditRequest)
    : [];

  return {
    id: raw.id ?? null,
    status: raw.status ?? "draft",
    version: raw.version ?? 1,
    priority: raw.priority ?? "normal",
    title: raw.title ?? "",
    slug: raw.slug ?? "",
    sapo: raw.sapo ?? "",
    categoryId: raw.categoryId ?? "",
    categoryName: raw.categoryName ?? "",
    subCategoryId: raw.subCategoryId ?? "",
    subCategoryName: raw.subCategoryName ?? "",
    coverImage: raw.coverImage ?? null,
    author: {
      authorId: raw.author?.authorId ?? "",
      penName: raw.author?.penName ?? "",
      coAuthors: raw.author?.coAuthors ?? "",
    },
    contentJson: raw.contentJson ?? null,
    contentHtml: raw.contentHtml ?? "",
    seo: {
      metaTitle: raw.seo?.metaTitle ?? "",
      metaDescription: raw.seo?.metaDescription ?? "",
      ogImageUrl: raw.seo?.ogImageUrl ?? null,
      tags: Array.isArray(raw.seo?.tags) ? raw.seo.tags : [],
    },
    viewCount: Number(raw.viewCount ?? 0),
    reviewedBy: raw.reviewedBy ?? null,
    publishedAt: raw.publishedAt ?? null,
    internalNotes: notes,
    revisions,
    corrections,
    editRequests,
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    updatedAtLabel: raw.updatedAt ? formatRelativeTime(raw.updatedAt) : "Chưa lưu",
  };
}

export function normalizeArticleListItem(raw) {
  const notes = Array.isArray(raw.internalNotes) ? raw.internalNotes.map(normalizeNote) : [];
  const latestEditorialNote = raw.latestEditorialNote
    ? normalizeNote(raw.latestEditorialNote)
    : notes.filter((n) => n.isEditorial).slice(-1)[0] ?? null;

  const fallbackChecklist = evaluatePreFlightChecklist({
    title: raw.title,
    sapo: raw.sapo,
    categoryId: raw.categoryId,
    coverImage: raw.coverImageUrl ? { url: raw.coverImageUrl } : null,
  });

  return {
    id: raw.id,
    status: raw.status,
    version: raw.version ?? 1,
    priority: raw.priority ?? "normal",
    title: raw.title || "(Bài viết chưa đặt tiêu đề)",
    slug: raw.slug ?? "",
    sapo: raw.sapo ?? "",
    categoryId: raw.categoryId ?? "",
    category: raw.category || "Chưa phân loại",
    subCategoryId: raw.subCategoryId ?? "",
    subCategory: raw.subCategory ?? "",
    coverImageUrl: raw.coverImageUrl ?? "",
    wordCount: raw.wordCount ?? fallbackChecklist.totalWords,
    readingMinutes: raw.readingMinutes ?? fallbackChecklist.readingMinutes,
    viewCount: Number(raw.viewCount ?? 0),
    checklistDone: raw.checklistDone ?? fallbackChecklist.completedCount,
    checklistTotal: raw.checklistTotal ?? fallbackChecklist.totalCount,
    noteCount: raw.noteCount ?? notes.length,
    internalNotes: notes,
    latestEditorialNote,
    updatedAtIso: raw.updatedAt || "",
    updatedAt: raw.updatedAt ? formatRelativeTime(raw.updatedAt) : "Vừa xong",
  };
}

export function normalizeEditorListItem(raw) {
  const base = normalizeArticleListItem(raw);

  return {
    ...base,
    author: {
      authorId: raw.author?.authorId ?? "",
      fullName: raw.author?.fullName ?? "",
      penName: raw.author?.penName ?? "",
      coAuthors: raw.author?.coAuthors ?? "",
      role: raw.author?.role ?? "reporter",
    },
    authorName: raw.author?.penName || raw.author?.fullName || "Không rõ tác giả",
  };
}
