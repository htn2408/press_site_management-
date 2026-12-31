export function toVietnameseSlug(rawText = "") {
  return String(rawText)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 140);
}

export function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(textOrHtml = "") {
  const plain = stripHtml(textOrHtml);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function estimateReadingMinutes(wordCount) {
  return Math.max(1, Math.ceil((Number(wordCount) || 0) / 220));
}

export function evaluateChecklistCount({ title, sapo, categoryId, coverImage }) {
  return 4 - getMissingChecklistItems({ title, sapo, categoryId, coverImage }).length;
}

export function getMissingChecklistItems({ title, sapo, categoryId, coverImage }) {
  const missing = [];
  if (String(title || "").trim().length < 10) missing.push("Tiêu đề (tối thiểu 10 ký tự)");
  if (countWords(sapo) < 10) missing.push("Đoạn Sapo mở bài (tối thiểu 10 từ)");
  if (!categoryId) missing.push("Chuyên mục bài viết");
  if (!coverImage?.url) missing.push("Ảnh đại diện");
  return missing;
}

export function createEmptyTiptapDoc() {
  return {
    type: "doc",
    content: [{ type: "paragraph" }],
  };
}
