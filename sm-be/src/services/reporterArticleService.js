import crypto from "node:crypto";
import { withTransaction } from "../config/db.js";
import * as articleRepository from "../repositories/articleRepository.js";
import * as editRequestRepository from "../repositories/editRequestRepository.js";
import * as noteRepository from "../repositories/noteRepository.js";
import * as revisionRepository from "../repositories/revisionRepository.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../errors/AppErrors.js";
import {
  countWords,
  estimateReadingMinutes,
  createEmptyTiptapDoc,
  getMissingChecklistItems,
} from "../utils/slugify.js";
import {
  mapArticleToListItem,
  mapArticleToDetail,
  mapNote,
  mapEditRequest,
} from "../utils/articleMapper.js";
import {
  ROLE_LABELS_VI,
  resolveCurrentUser,
  validateCategories,
  generateUniqueSlug,
  syncTags,
  createRevisionIfChanged,
  throwVersionConflict,
} from "../utils/articleHelpers.js";

const EDITABLE_STATUSES = ["draft", "needs_revision"];
const EDIT_REQUESTABLE_STATUSES = ["pending", "approved", "published"];

function assertEditableStatus(status) {
  if (status === "pending") {
    throw new ForbiddenError(
      "Bài viết đã gửi Ban biên tập duyệt nên bị khóa chỉnh sửa, vui lòng gửi Đề nghị sửa nếu cần điều chỉnh"
    );
  }
  if (status === "approved") {
    throw new ForbiddenError(
      "Bài viết đã được Ban biên tập duyệt, vui lòng gửi Đề nghị sửa nếu cần điều chỉnh"
    );
  }
  if (status === "published") {
    throw new ForbiddenError(
      "Bài viết đã xuất bản, không thể chỉnh sửa trực tiếp — vui lòng gửi Đề nghị sửa hoặc đính chính"
    );
  }
  if (!EDITABLE_STATUSES.includes(status)) {
    throw new ForbiddenError("Trạng thái hiện tại của bài viết không cho phép chỉnh sửa");
  }
}

function throwAtomicUpdateFailure(current, { expectedVersion }) {
  if (!current) {
    throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
  }

  assertEditableStatus(current.status);

  throwVersionConflict(current, expectedVersion);
}

async function resolveOwnedArticle(articleId, currentUserId, db) {
  const article = await articleRepository.findBasicById(articleId, db);
  if (!article) {
    throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
  }
  if (article.author_id !== currentUserId) {
    throw new ForbiddenError("Bạn không có quyền thao tác trên bài viết của phóng viên khác");
  }
  return article;
}

export async function listArticles(currentUser, filters) {
  const rows = await articleRepository.findManyByAuthor({
    authorId: currentUser.id,
    ...filters,
  });
  return rows.map(mapArticleToListItem);
}

export async function getSidebarCounts(currentUser) {
  const groups = await articleRepository.countGroupByStatus(currentUser.id);
  const byStatus = {
    draft: 0,
    needs_revision: 0,
    pending: 0,
    approved: 0,
    scheduled: 0,
    published: 0,
    archived: 0,
  };

  let total = 0;
  for (const g of groups) {
    const count = g._count?._all ?? 0;
    total += count;
    if (byStatus[g.status] !== undefined) {
      byStatus[g.status] = count;
    }
  }

  return {
    myArticles: total,
    draft: byStatus.draft,
    needsRevision: byStatus.needs_revision,
    pending: byStatus.pending,
    approved: byStatus.approved,
    pendingReview: byStatus.pending + byStatus.needs_revision,
    published: byStatus.published,
  };
}

export async function getArticleDetail(articleId, currentUser) {
  const detail = await articleRepository.findDetailById(articleId);
  if (!detail) {
    throw new NotFoundError("Không tìm thấy bài viết yêu cầu");
  }
  if (detail.author_id !== currentUser.id) {
    throw new ForbiddenError("Bạn không có quyền xem bài viết của phóng viên khác");
  }
  return mapArticleToDetail(detail);
}

export async function createArticle(payload, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    await validateCategories(payload.categoryId, payload.subCategoryId, tx);

    const id = crypto.randomUUID();
    const slug = await generateUniqueSlug(payload.slug, payload.title, null, tx);
    const wordCount = countWords(`${payload.sapo} ${payload.contentHtml}`);
    const readingMinutes = estimateReadingMinutes(wordCount);
    const penName = payload.penName || user.pen_name || user.full_name;

    await articleRepository.create(
      {
        id,
        status: "draft",
        version: 1,
        priority: payload.priority,
        title: payload.title,
        slug,
        sapo: payload.sapo,
        category_id: payload.categoryId,
        sub_category_id: payload.subCategoryId,
        author_id: user.id,
        pen_name: penName,
        co_authors: payload.coAuthors,
        cover_image: payload.coverImage,
        content_json: payload.contentJson,
        content_html: payload.contentHtml,
        seo: payload.seo,
        word_count: wordCount,
        reading_minutes: readingMinutes,
      },
      tx
    );

    if (payload.tags.length > 0) {
      await syncTags(id, payload.tags, tx);
    }

    await createRevisionIfChanged(
      {
        articleId: id,
        saveType: payload.saveType,
        savedBy: user.id,
        savedByName: penName,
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

    const created = await articleRepository.findDetailById(id, tx);
    return mapArticleToDetail(created);
  });
}

export async function updateArticle(articleId, payload, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    const existing = await resolveOwnedArticle(articleId, user.id, tx);
    assertEditableStatus(existing.status);
    await validateCategories(payload.categoryId, payload.subCategoryId, tx);

    const expectedVersion = payload.forceOverwrite ? null : payload.expectedVersion;
    if (expectedVersion !== null && existing.version !== expectedVersion) {
      throwAtomicUpdateFailure(existing, { expectedVersion });
    }

    const slug = await generateUniqueSlug(
      payload.slug || existing.slug,
      payload.title,
      articleId,
      tx
    );
    const wordCount = countWords(`${payload.sapo} ${payload.contentHtml}`);
    const readingMinutes = estimateReadingMinutes(wordCount);
    const penName = payload.penName || existing.pen_name || user.pen_name || user.full_name;

    const updatedRes = await articleRepository.updateWhere(
      {
        id: articleId,
        authorId: user.id,
        allowedStatuses: EDITABLE_STATUSES,
        expectedVersion,
      },
      {
        priority: payload.priority,
        title: payload.title,
        slug,
        sapo: payload.sapo,
        category_id: payload.categoryId,
        sub_category_id: payload.subCategoryId,
        pen_name: penName,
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
      throwAtomicUpdateFailure(latest, { expectedVersion });
    }

    await syncTags(articleId, payload.tags, tx);

    if (payload.saveType === "manual") {
      await createRevisionIfChanged(
        {
          articleId,
          saveType: "manual",
          savedBy: user.id,
          savedByName: penName,
          wordCount,
          snapshot: {
            title: payload.title,
            sapo: payload.sapo,
            contentJson: payload.contentJson,
            contentHtml: payload.contentHtml,
          },
        },
        tx
      );
    }

    const updated = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(updated);
  });
}

export async function submitArticle(articleId, { noteText, expectedVersion }, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    const existing = await resolveOwnedArticle(articleId, user.id, tx);
    assertEditableStatus(existing.status);

    const missingChecklist = getMissingChecklistItems({
      title: existing.title,
      sapo: existing.sapo,
      categoryId: existing.category_id,
      coverImage: existing.cover_image,
    });
    if (missingChecklist.length > 0) {
      throw new BadRequestError(
        `Chưa đủ 4/4 mục kiểm tra trước khi gửi duyệt. Còn thiếu: ${missingChecklist.join(", ")}`
      );
    }

    const wordCount = countWords(`${existing.sapo} ${existing.content_html}`);
    const penName = existing.pen_name || user.pen_name || user.full_name;

    const updatedRes = await articleRepository.updateWhere(
      {
        id: articleId,
        authorId: user.id,
        allowedStatuses: EDITABLE_STATUSES,
        expectedVersion,
      },
      {
        status: "pending",
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      throwAtomicUpdateFailure(latest, { expectedVersion });
    }

    await createRevisionIfChanged(
      {
        articleId,
        saveType: "manual",
        savedBy: user.id,
        savedByName: penName,
        wordCount,
        snapshot: {
          title: existing.title,
          sapo: existing.sapo,
          contentJson: existing.content_json ?? createEmptyTiptapDoc(),
          contentHtml: existing.content_html,
        },
      },
      tx
    );

    if (noteText) {
      await noteRepository.create(
        {
          id: crypto.randomUUID(),
          article_id: articleId,
          author_id: user.id,
          author_name: penName,
          author_role: ROLE_LABELS_VI[user.role] || "Phóng viên",
          is_editorial: false,
          content: noteText,
        },
        tx
      );
    }

    const submitted = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(submitted);
  });
}

export async function withdrawArticle(articleId, _payload, currentUser) {
  await resolveOwnedArticle(articleId, currentUser.id);
  throw new ForbiddenError(
    "Quy trình tòa soạn không cho phép phóng viên rút bài về bản nháp. Nếu cần chỉnh sửa bài đã gửi duyệt, vui lòng gửi Đề nghị sửa tới Ban biên tập."
  );
}

export async function deleteDraft(articleId, currentUser) {
  const existing = await resolveOwnedArticle(articleId, currentUser.id);
  if (existing.status !== "draft") {
    throw new ForbiddenError("Chỉ được phép xóa bài viết ở trạng thái Bản nháp");
  }

  const deletedRes = await articleRepository.deleteDraftWhere({
    id: articleId,
    authorId: currentUser.id,
  });

  if (deletedRes.count === 0) {
    throw new ConflictError("Không thể xóa vì trạng thái bài viết vừa thay đổi ở nơi khác");
  }

  return { id: articleId, message: "Đã xóa bản nháp thành công" };
}

export async function addInternalNote(articleId, { content }, currentUser) {
  const user = await resolveCurrentUser(currentUser);
  const existing = await resolveOwnedArticle(articleId, user.id);
  const authorName = existing.pen_name || user.pen_name || user.full_name;

  const created = await noteRepository.create({
    id: crypto.randomUUID(),
    article_id: articleId,
    author_id: user.id,
    author_name: authorName,
    author_role: ROLE_LABELS_VI[user.role] || "Phóng viên",
    is_editorial: false,
    content,
  });

  return mapNote(created);
}

export async function createEditRequest(articleId, { reason }, currentUser) {
  const user = await resolveCurrentUser(currentUser);
  const existing = await resolveOwnedArticle(articleId, user.id);

  if (!EDIT_REQUESTABLE_STATUSES.includes(existing.status)) {
    throw new BadRequestError(
      "Bài viết đang mở quyền chỉnh sửa trực tiếp — bạn có thể sửa thẳng mà không cần gửi đề nghị sửa"
    );
  }

  const requesterName = existing.pen_name || user.pen_name || user.full_name;
  const created = await editRequestRepository.create({
    id: crypto.randomUUID(),
    article_id: articleId,
    article_status_at_request: existing.status,
    requested_by: user.id,
    requested_by_name: requesterName,
    reason,
    status: "open",
  });

  return mapEditRequest(created);
}

export async function restoreRevision(
  articleId,
  revisionId,
  { expectedVersion = null } = {},
  currentUser
) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    const existing = await resolveOwnedArticle(articleId, user.id, tx);
    assertEditableStatus(existing.status);

    const targetRev = await revisionRepository.findByIdAndArticle(revisionId, articleId, tx);
    if (!targetRev) {
      throw new NotFoundError("Không tìm thấy phiên bản lưu cần khôi phục");
    }

    const snap = targetRev.snapshot && typeof targetRev.snapshot === "object" ? targetRev.snapshot : {};
    const title = snap.title ?? existing.title;
    const sapo = snap.sapo ?? existing.sapo;
    const contentJson = snap.contentJson ?? existing.content_json ?? createEmptyTiptapDoc();
    const contentHtml = snap.contentHtml ?? existing.content_html;

    const wordCount = countWords(`${sapo} ${contentHtml}`);
    const readingMinutes = estimateReadingMinutes(wordCount);
    const penName = existing.pen_name || user.pen_name || user.full_name;

    const updatedRes = await articleRepository.updateWhere(
      {
        id: articleId,
        authorId: user.id,
        allowedStatuses: EDITABLE_STATUSES,
        expectedVersion,
      },
      {
        title,
        sapo,
        content_json: contentJson,
        content_html: contentHtml,
        word_count: wordCount,
        reading_minutes: readingMinutes,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedRes.count === 0) {
      const latest = await articleRepository.findBasicById(articleId, tx);
      throwAtomicUpdateFailure(latest, { expectedVersion });
    }

    await createRevisionIfChanged(
      {
        articleId,
        saveType: "manual",
        savedBy: user.id,
        savedByName: penName,
        wordCount,
        snapshot: { title, sapo, contentJson, contentHtml },
        force: true,
      },
      tx
    );

    const restored = await articleRepository.findDetailById(articleId, tx);
    return mapArticleToDetail(restored);
  });
}
