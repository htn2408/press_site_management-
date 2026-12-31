import { BadRequestError } from "../errors/AppErrors.js";
import {
  validateListQuery,
  validateSaveArticlePayload,
  parseOptionalVersion,
} from "./articleValidation.js";

const ALLOWED_EDITOR_STATUS_FILTERS = new Set([
  "all",
  "draft",
  "needs_revision",
  "pending",
  "approved",
  "published",
]);

export function validateEditorListQuery(query) {
  const base = validateListQuery(query);

  if (!ALLOWED_EDITOR_STATUS_FILTERS.has(base.status)) {
    throw new BadRequestError("Tham số lọc trạng thái bài viết không hợp lệ");
  }

  let since = null;
  if (query.since) {
    const raw = String(query.since).trim();
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestError("Tham số mốc thời gian (since) không hợp lệ");
    }
    since = parsed.toISOString();
  }

  return { ...base, since };
}

export function validateEditorSavePayload(body) {
  const payload = validateSaveArticlePayload(
    { ...body, saveType: "editorial" },
    { allowEditorial: true }
  );
  const editorialNote = body?.editorialNote ? String(body.editorialNote).trim() : "";
  if (editorialNote.length > 2000) {
    throw new BadRequestError("Lời nhắn cho phóng viên không được vượt quá 2000 ký tự");
  }

  const correction = body?.correction ? String(body.correction).trim() : "";
  if (correction.length > 2000) {
    throw new BadRequestError("Nội dung đính chính không được vượt quá 2000 ký tự");
  }

  return { ...payload, editorialNote, correction };
}

export function validateApprovePayload(body) {
  if (!body || typeof body !== "object") {
    return { noteText: "", expectedVersion: null };
  }
  const noteText = body.noteText ? String(body.noteText).trim() : "";
  if (noteText.length > 2000) {
    throw new BadRequestError("Ghi chú duyệt bài không được vượt quá 2000 ký tự");
  }
  const expectedVersion = parseOptionalVersion(body.expectedVersion);
  return { noteText, expectedVersion };
}

export function validateRejectPayload(body) {
  if (!body || typeof body !== "object") {
    throw new BadRequestError("Vui lòng nhập lý do trả lại bài viết");
  }
  const noteText = body.noteText ? String(body.noteText).trim() : "";
  if (!noteText) {
    throw new BadRequestError("Vui lòng nhập lý do trả lại bài viết để phóng viên biết cần sửa gì");
  }
  if (noteText.length > 2000) {
    throw new BadRequestError("Lý do trả lại không được vượt quá 2000 ký tự");
  }
  const expectedVersion = parseOptionalVersion(body.expectedVersion);
  return { noteText, expectedVersion };
}

export function validatePublishPayload(body) {
  if (!body || typeof body !== "object") {
    return { expectedVersion: null };
  }
  return { expectedVersion: parseOptionalVersion(body.expectedVersion) };
}
