import crypto from "node:crypto";
import { withTransaction } from "../config/db.js";
import * as articleRepository from "../repositories/articleRepository.js";
import * as editRequestRepository from "../repositories/editRequestRepository.js";
import * as noteRepository from "../repositories/noteRepository.js";
import { ConflictError, ForbiddenError, NotFoundError } from "../errors/AppErrors.js";
import { ALLOWED_EDITOR_ROLES } from "../auth/editorAuthMiddleware.js";
import {
  ROLE_LABELS_VI,
  resolveCurrentUser,
  resolveEditorCategoryScope,
  assertArticleInEditorScope,
  throwVersionConflict,
} from "../utils/articleHelpers.js";
import { mapEditRequest } from "../utils/articleMapper.js";
import { getStatusLabelVi } from "../utils/statusLabels.js";

function assertEditorRole(user) {
  if (!ALLOWED_EDITOR_ROLES.has(user.role)) {
    throw new ForbiddenError("Tài khoản không có quyền xử lý đề nghị sửa bài");
  }
}

export async function listEditRequests(currentUser, filters) {
  const user = await resolveCurrentUser(currentUser);
  assertEditorRole(user);
  const allowedCategoryIds = await resolveEditorCategoryScope(user);
  const rows = await editRequestRepository.findManyForEditor({ ...filters, allowedCategoryIds });
  return rows.map(mapEditRequest);
}

async function closeEditRequest(requestId, targetStatus, resolutionNote, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await editRequestRepository.findById(requestId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy đề nghị sửa bài yêu cầu");
    }
    assertArticleInEditorScope(existing.articles?.category_id, allowedCategoryIds);
    if (existing.status !== "open") {
      throw new ConflictError("Đề nghị sửa này đã được xử lý trước đó");
    }

    const editorName = user.pen_name || user.full_name;
    const updatedRes = await editRequestRepository.resolveWhereOpen(
      requestId,
      {
        status: targetStatus,
        resolved_by: user.id,
        resolved_by_name: editorName,
        resolution_note: resolutionNote || null,
        resolved_at: new Date(),
      },
      tx
    );

    if (updatedRes.count === 0) {
      throw new ConflictError("Đề nghị sửa vừa được biên tập viên khác xử lý");
    }

    const updated = await editRequestRepository.findById(requestId, tx);
    return mapEditRequest(updated);
  });
}

export async function resolveEditRequest(requestId, { resolutionNote }, currentUser) {
  return closeEditRequest(requestId, "resolved", resolutionNote, currentUser);
}

export async function dismissEditRequest(requestId, { resolutionNote }, currentUser) {
  return closeEditRequest(requestId, "dismissed", resolutionNote, currentUser);
}

const RETURNABLE_STATUSES = ["pending", "approved"];

export async function returnArticleFromRequest(requestId, { resolutionNote }, currentUser) {
  return withTransaction(async (tx) => {
    const user = await resolveCurrentUser(currentUser, tx);
    assertEditorRole(user);
    const allowedCategoryIds = await resolveEditorCategoryScope(user, tx);

    const existing = await editRequestRepository.findById(requestId, tx);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy đề nghị sửa bài yêu cầu");
    }
    if (existing.status !== "open") {
      throw new ConflictError("Đề nghị sửa này đã được xử lý trước đó");
    }

    const article = await articleRepository.findBasicById(existing.article_id, tx);
    if (!article) {
      throw new NotFoundError("Không tìm thấy bài viết liên quan");
    }
    assertArticleInEditorScope(article.category_id, allowedCategoryIds);
    if (article.status === "published") {
      throw new ConflictError(
        "Bài đã xuất bản không thể trả về phóng viên sửa — hãy chỉnh sửa trực tiếp kèm nội dung đính chính"
      );
    }
    if (!RETURNABLE_STATUSES.includes(article.status)) {
      throw new ConflictError(
        `Chỉ trả bài về cho phóng viên khi bài đang chờ duyệt hoặc đã duyệt. Bài này hiện ở trạng thái "${getStatusLabelVi(article.status)}".`
      );
    }

    const editorName = user.pen_name || user.full_name;
    const noteContent =
      resolutionNote ||
      `Đã trả bài để phóng viên chỉnh sửa theo đề nghị: ${existing.reason}`;

    const updatedArticle = await articleRepository.updateWhereForEditor(
      {
        id: article.id,
        allowedStatuses: RETURNABLE_STATUSES,
        expectedVersion: article.version,
      },
      {
        status: "needs_revision",
        reviewed_by: user.id,
        version: { increment: 1 },
      },
      tx
    );

    if (updatedArticle.count === 0) {
      const latest = await articleRepository.findBasicById(article.id, tx);
      throwVersionConflict(
        latest,
        article.version,
        "Trạng thái bài viết vừa thay đổi ở nơi khác, vui lòng tải lại trước khi xử lý"
      );
    }

    await noteRepository.create(
      {
        id: crypto.randomUUID(),
        article_id: article.id,
        author_id: user.id,
        author_name: editorName,
        author_role: ROLE_LABELS_VI[user.role] || "Biên tập viên",
        is_editorial: true,
        content: noteContent,
      },
      tx
    );

    const updatedReq = await editRequestRepository.resolveWhereOpen(
      requestId,
      {
        status: "resolved",
        resolved_by: user.id,
        resolved_by_name: editorName,
        resolution_note: noteContent,
        resolved_at: new Date(),
      },
      tx
    );

    if (updatedReq.count === 0) {
      throw new ConflictError("Đề nghị sửa vừa được biên tập viên khác xử lý");
    }

    const updated = await editRequestRepository.findById(requestId, tx);
    return mapEditRequest(updated);
  });
}
