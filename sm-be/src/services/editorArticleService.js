import crypto from "node:crypto";
import { withTransaction } from "../config/db.js";
import * as articleRepository from "../repositories/articleRepository.js";
import * as editRequestRepository from "../repositories/editRequestRepository.js";
import * as noteRepository from "../repositories/noteRepository.js";
import * as correctionRepository from "../repositories/correctionRepository.js";
import { BadRequestError, ForbiddenError, NotFoundError } from "../errors/AppErrors.js";
import { countWords, estimateReadingMinutes } from "../utils/slugify.js";
import { mapArticleToDetail, mapArticleToEditorListItem } from "../utils/articleMapper.js";
import {
  ROLE_LABELS_VI,
  resolveCurrentUser,
  resolveEditorCategoryScope,
  assertArticleInEditorScope,
  validateCategories,
  generateUniqueSlug,
  syncTags,
  createRevisionIfChanged,
  throwVersionConflict,
} from "../utils/articleHelpers.js";
import { getStatusLabelVi } from "../utils/statusLabels.js";
import { ALLOWED_EDITOR_ROLES } from "../auth/editorAuthMiddleware.js";

const REVIEWABLE_STATUSES = ["pending"];

const PUBLISHABLE_STATUSES = ["approved"];

function assertEditorRole(user) {
  if (!ALLOWED_EDITOR_ROLES.has(user.role)) {
    throw new ForbiddenError("Tài khoản không có quyền thao tác trong khu vực Ban biên tập");
  }
}

export async function listArticles(currentUser, filters) {
  const user = await resolveCurrentUser(currentUser);
  assertEditorRole(user);
  const allowedCategoryIds = await resolveEditorCategoryScope(user);
  const rows = await articleRepository.findManyForEditor({ ...filters, allowedCategoryIds });
  return rows.map(mapArticleToEditorListItem);
}

export async function getSidebarCounts(currentUser) {
  const user = await resolveCurrentUser(currentUser);
  assertEditorRole(user);
  const allowedCategoryIds = await resolveEditorCategoryScope(user);
  const [groups, openEditRequests] = await Promise.all([
    articleRepository.countGroupByStatusForEditor(allowedCategoryIds),
    editRequestRepository.countOpen(allowedCategoryIds),
  ]);
  const byStatus = {
    draft: 0,
    needs_revision: 0,
    pending: 0,
    approved: 0,
    published: 0,
  };

  let total = 0;
  let other = 0;
  for (const g of groups) {
    const count = g._count?._all ?? 0;
    if (byStatus[g.status] !== undefined) {
      byStatus[g.status] = count;
      total += count;
    } else {
      other += count;
    }
  }

  return {
    total: total + other,
    pending: byStatus.pending,
    approved: byStatus.approved,
    returned: byStatus.needs_revision,
    published: byStatus.published,
    pendingReview: byStatus.pending + byStatus.needs_revision,
    openEditRequests,
  };
}

export async function getArticleDetail(articleId, currentUser) {
  const user = await resolveCurrentUser(currentUser);
  assertEditorRole(user);
  const allowedCategoryIds = await resolveEditorCategoryScope(user);

  const detail = await articleRepository.findDetailById(articleId);
  if (!detail) {
    throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
  }
  assertArticleInEditorScope(detail.category_id, allowedCategoryIds);
  return mapArticleToDetail(detail);
}

export async function updateArticle(articleId, payload, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await articleRepository.findBasicById(articleId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
    }
    assertArticleInEditorScope(existing.category_id, allowedCategoryIds);
    if (payload.categoryId) {
      assertArticleInEditorScope(payload.categoryId, allowedCategoryIds);
    }

    const wasPublished = existing.status === "published";
    if (wasPublished && !payload.correction?.trim()) {
      throw new BadRequestError(
        "Bài đã xuất bản: mọi lần chỉnh sửa đều phải kèm nội dung đính chính để độc giả biết bài đã thay đổi"
      );
    }

    await validateCategories(payload.categoryId, payload.subCategoryId, tx);

    const expectedVersion = payload.forceOverwrite ? null : payload.expectedVersion;
    if (expectedVersion !== null && existing.version !== expectedVersion) {
      throwVersionConflict(existing, expectedVersion);
    }

    const slug = wasPublished
      ? existing.slug
      : await generateUniqueSlug(payload.slug || existing.slug, payload.title, articleId, tx);
    const wordCount = countWords(`${payload.sapo} ${payload.contentHtml}`);
    const readingMinutes = estimateReadingMinutes(wordCount);

    const updatedRes = await articleRepository.updateWhereForEditor(
      { id: articleId, expectedVersion },
      {
        priority: payload.priority,
        title: payload.title,
        slug,
        sapo: payload.sapo,
        category_id: payload.categoryId,
        sub_category_id: payload.subCategoryId,
        co_authors: payload.coAuthors,
        cover_image: payload.coverImage,
        content_json: payload.contentJson,
        content_html: payload.contentHtml,
        seo: payload.seo,
        word_count: wordCount,
        reading_minutes: readingMinutes,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      throwVersionConflict(latest, expectedVersion);
    }

    await syncTags(articleId, payload.tags, tx);

    const editorName = user.pen_name || user.full_name;
    await createRevisionIfChanged(
      {
        articleId,
        saveType: "editorial",
        savedBy: user.id,
        savedByName: editorName,
        wordCount,
        snapshot: {
          title: payload.title,
          sapo: payload.sapo,
          contentJson: payload.contentJson,
          contentHtml: payload.contentHtml,
        },
        force: true,
      },
      tx
    );

    await noteRepository.create(
      {
        id: crypto.randomUUID(),
        article_id: articleId,
        author_id: user.id,
        author_name: editorName,
        author_role: ROLE_LABELS_VI[user.role] || "Biên tập viên",
        is_editorial: true,
        content: payload.editorialNote?.trim() || "Biên tập viên đã chỉnh sửa nội dung bài viết.",
      },
      tx
    );

    if (wasPublished) {
      await correctionRepository.create(
        {
          id: crypto.randomUUID(),
          article_id: articleId,
          article_version: existing.version + 1,
          content: payload.correction.trim(),
          created_by: user.id,
          created_by_name: editorName,
        },
        tx
      );
    }

    const updated = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(updated);
  });
}

export async function approveArticle(articleId, { noteText, expectedVersion }, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await articleRepository.findBasicById(articleId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
    }
    assertArticleInEditorScope(existing.category_id, allowedCategoryIds);

    const updatedRes = await articleRepository.updateWhereForEditor(
      {
        id: articleId,
        allowedStatuses: REVIEWABLE_STATUSES,
        expectedVersion,
      },
      {
        status: "approved",
        reviewed_by: user.id,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      const wrongStatus = latest && latest.status !== "pending";
      throwVersionConflict(
        latest,
        expectedVersion,
        wrongStatus
          ? `Chỉ duyệt được bài đang chờ duyệt. Bài này hiện ở trạng thái "${getStatusLabelVi(latest.status)}".`
          : null
      );
    }

    const editorName = user.pen_name || user.full_name;
    if (noteText) {
      await noteRepository.create(
        {
          id: crypto.randomUUID(),
          article_id: articleId,
          author_id: user.id,
          author_name: editorName,
          author_role: ROLE_LABELS_VI[user.role] || "Biên tập viên",
          is_editorial: true,
          content: noteText,
        },
        tx
      );
    }

    const approved = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(approved);
  });
}

export async function rejectArticle(articleId, { noteText, expectedVersion }, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await articleRepository.findBasicById(articleId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
    }
    assertArticleInEditorScope(existing.category_id, allowedCategoryIds);

    const updatedRes = await articleRepository.updateWhereForEditor(
      {
        id: articleId,
        allowedStatuses: REVIEWABLE_STATUSES,
        expectedVersion,
      },
      {
        status: "needs_revision",
        reviewed_by: user.id,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      const wrongStatus = latest && latest.status !== "pending";
      throwVersionConflict(
        latest,
        expectedVersion,
        wrongStatus
          ? `Chỉ trả lại được bài đang chờ duyệt. Bài này hiện ở trạng thái "${getStatusLabelVi(latest.status)}".`
          : null
      );
    }

    await noteRepository.create(
      {
        id: crypto.randomUUID(),
        article_id: articleId,
        author_id: user.id,
        author_name: user.pen_name || user.full_name,
        author_role: ROLE_LABELS_VI[user.role] || "Biên tập viên",
        is_editorial: true,
        content: noteText,
      },
      tx
    );

    const rejected = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(rejected);
  });
}

export async function publishArticle(articleId, { expectedVersion }, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    if (user.role !== "managing_editor" && user.role !== "admin") {
      throw new ForbiddenError(
        "Chỉ Trưởng ban biên tập hoặc Quản trị viên mới có quyền xuất bản bài viết"
      );
    }
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await articleRepository.findBasicById(articleId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
    }
    assertArticleInEditorScope(existing.category_id, allowedCategoryIds);

    const updatedRes = await articleRepository.updateWhereForEditor(
      {
        id: articleId,
        allowedStatuses: PUBLISHABLE_STATUSES,
        expectedVersion,
      },
      {
        status: "published",
        published_at: new Date(),
        reviewed_by: user.id,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      const wrongStatus = latest && latest.status !== "approved";
      throwVersionConflict(
        latest,
        expectedVersion,
        wrongStatus
          ? `Chỉ xuất bản được bài đã duyệt. Bài này hiện ở trạng thái "${getStatusLabelVi(latest.status)}".`
          : null
      );
    }

    const published = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(published);
  });
}
