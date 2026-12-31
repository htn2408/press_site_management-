import { SLOT_DEFINITION_MAP } from "../constants/homepageLayout.js";
import { BadRequestError } from "../errors/AppErrors.js";

export function validateSaveSlotsPayload(body) {
  if (!body || !Array.isArray(body.slots)) {
    throw new BadRequestError("Danh sách ô vị trí (slots) không hợp lệ");
  }

  const seenKeys = new Set();
  const normalized = [];

  for (const item of body.slots) {
    const slotKey = typeof item?.slotKey === "string" ? item.slotKey.trim() : "";
    if (!slotKey || !SLOT_DEFINITION_MAP.has(slotKey)) {
      throw new BadRequestError(`Ô vị trí không tồn tại trong sơ đồ trang chủ: ${slotKey || "(trống)"}`);
    }
    if (seenKeys.has(slotKey)) {
      throw new BadRequestError(`Ô vị trí bị trùng lặp trong yêu cầu: ${slotKey}`);
    }
    seenKeys.add(slotKey);

    const rawArticleId = item?.articleId;
    const articleId =
      rawArticleId === null || rawArticleId === undefined || String(rawArticleId).trim() === ""
        ? null
        : String(rawArticleId).trim();

    normalized.push({ slotKey, articleId });
  }

  return normalized;
}
