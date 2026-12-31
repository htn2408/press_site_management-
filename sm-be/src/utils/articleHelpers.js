import crypto from "node:crypto";
import * as articleRepository from "../repositories/articleRepository.js";
import * as categoryRepository from "../repositories/categoryRepository.js";
import * as userRepository from "../repositories/userRepository.js";
import * as tagRepository from "../repositories/tagRepository.js";
import * as revisionRepository from "../repositories/revisionRepository.js";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/AppErrors.js";
import { toVietnameseSlug } from "./slugify.js";
import { ROLE_LABELS_VI } from "./statusLabels.js";

export const MAX_REVISIONS_PER_ARTICLE = 15;

export { ROLE_LABELS_VI };

export async function resolveCurrentUser(currentUser, db) {
  const user = await userRepository.findById(currentUser.id, db);
  if (!user) {
    throw new UnauthorizedError("Tài khoản không tồn tại trong hệ thống");
  }
  if (user.is_active === false) {
    throw new ForbiddenError("Tài khoản của bạn đã bị tạm khóa, vui lòng liên hệ Quản trị viên");
  }
  return user;
}

export async function resolveEditorCategoryScope(user, db) {
  if (user.role === "managing_editor" || user.role === "admin") {
    return null;
  }
  const assigned = await userRepository.findAssignedCategories(user.id, db);
  return assigned.map((c) => c.id);
}

export function assertArticleInEditorScope(articleCategoryId, allowedCategoryIds) {
  if (allowedCategoryIds === null) return;
  if (!articleCategoryId || !allowedCategoryIds.includes(articleCategoryId)) {
    throw new ForbiddenError("Bạn không được phân công quản lý chuyên mục của bài viết này");
  }
}

export async function validateCategories(categoryId, subCategoryId, db) {
  if (categoryId) {
    const cat = await categoryRepository.findById(categoryId, db);
    if (!cat) {
      throw new BadRequestError("Chuyên mục chính không tồn tại trong hệ thống");
    }
  }
  if (subCategoryId) {
    const sub = await categoryRepository.findById(subCategoryId, db);
    if (!sub) {
      throw new BadRequestError("Tiểu mục không tồn tại trong hệ thống");
    }
    if (categoryId && sub.parent_id && sub.parent_id !== categoryId) {
      throw new BadRequestError("Tiểu mục không thuộc chuyên mục chính đã chọn");
    }
  }
}

export async function generateUniqueSlug(rawSlug, title, excludeId, db) {
  const base =
    toVietnameseSlug(rawSlug || title) ||
    `ban-nhap-${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;

  let candidate = base.slice(0, 150);
  let suffix = 2;
  while (await articleRepository.existsBySlug(candidate, excludeId, db)) {
    candidate = `${base.slice(0, 140)}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export async function syncTags(articleId, tagNames, db) {
  const tagIds = [];
  for (const name of tagNames) {
    const slug = toVietnameseSlug(name);
    if (!slug) continue;
    const tag = await tagRepository.upsertBySlug(
      { id: crypto.randomUUID(), name, slug: slug.slice(0, 100) },
      db
    );
    tagIds.push(tag.id);
  }
  await tagRepository.replaceArticleTags(articleId, tagIds, db);
}

export async function createRevisionIfChanged(
  { articleId, saveType, savedBy, savedByName, wordCount, snapshot, force = false },
  db
) {
  const latest = await revisionRepository.findLatestByArticleId(articleId, db);
  if (!force && latest && latest.snapshot && typeof latest.snapshot === "object") {
    const prev = latest.snapshot;
    const unchanged =
      (prev.title ?? "") === (snapshot.title ?? "") &&
      (prev.sapo ?? "") === (snapshot.sapo ?? "") &&
      (prev.contentHtml ?? "") === (snapshot.contentHtml ?? "");
    if (unchanged) {
      return null;
    }
  }

  const nextVersionNo = (latest?.version_no ?? 0) + 1;
  const created = await revisionRepository.create(
    {
      id: crypto.randomUUID(),
      article_id: articleId,
      version_no: nextVersionNo,
      save_type: saveType,
      saved_by: savedBy,
      saved_by_name: savedByName,
      word_count: wordCount,
      snapshot,
    },
    db
  );

  await revisionRepository.pruneOldRevisions(articleId, MAX_REVISIONS_PER_ARTICLE, db);
  return created;
}

export function throwVersionConflict(current, expectedVersion, detailMessage = null) {
  if (!current) {
    throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
  }

  const details = {
    currentVersion: current.version,
    currentStatus: current.status,
    currentUpdatedAt:
      current.updated_at instanceof Date ? current.updated_at.toISOString() : current.updated_at,
  };

  if (detailMessage) {
    throw new ConflictError(detailMessage, details);
  }

  if (
    expectedVersion !== null &&
    expectedVersion !== undefined &&
    current.version !== expectedVersion
  ) {
    throw new ConflictError(
      "Bài viết vừa được cập nhật ở tab hoặc thiết bị khác, vui lòng tải lại trước khi lưu tiếp",
      details
    );
  }

  throw new ConflictError("Không thể cập nhật bài viết do xung đột dữ liệu đồng thời", details);
}
