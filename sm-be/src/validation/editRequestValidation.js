import { BadRequestError } from "../errors/AppErrors.js";

const ALLOWED_REQUEST_STATUS_FILTERS = new Set(["all", "open", "resolved", "dismissed"]);

export function validateCreateEditRequestPayload(body) {
  if (!body || typeof body !== "object") {
    throw new BadRequestError("Vui lòng nhập nội dung đề nghị sửa bài viết");
  }
  const reason = String(body.reason || "").trim();
  if (!reason) {
    throw new BadRequestError("Nội dung đề nghị sửa không được để trống");
  }
  if (reason.length > 2000) {
    throw new BadRequestError("Nội dung đề nghị sửa không được vượt quá 2000 ký tự");
  }
  return { reason };
}

export function validateEditRequestListQuery(query) {
  const status = query?.status ? String(query.status).trim() : "open";
  if (!ALLOWED_REQUEST_STATUS_FILTERS.has(status)) {
    throw new BadRequestError("Tham số lọc trạng thái đề nghị sửa không hợp lệ");
  }
  const search = query?.search ? String(query.search).trim() : "";
  return { status, search };
}

export function validateResolveEditRequestPayload(body, { requireNote = false } = {}) {
  const resolutionNote =
    body && typeof body === "object" && body.resolutionNote
      ? String(body.resolutionNote).trim()
      : "";

  if (requireNote && !resolutionNote) {
    throw new BadRequestError(
      "Vui lòng nhập lý do từ chối đề nghị sửa để phóng viên nắm rõ"
    );
  }
  if (resolutionNote.length > 2000) {
    throw new BadRequestError("Ghi chú xử lý không được vượt quá 2000 ký tự");
  }
  return { resolutionNote };
}
