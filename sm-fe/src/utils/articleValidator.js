import { IMAGE_UPLOAD_RULES } from "../constants/apiConfig.js";
import { countWords, estimateReadingMinutes } from "./slugify.js";

const DATA_IMAGE_REGEX = /data:image\/[a-z0-9.+-]+;base64,/i;

export function evaluatePreFlightChecklist(article) {
  const safeArticle = article ?? {};
  const bodyWords = countWords(safeArticle.contentHtml || "");
  const sapoWords = countWords(safeArticle.sapo || "");
  const totalWords = bodyWords + sapoWords;
  const titleChars = String(safeArticle.title || "").trim().length;

  const checklist = [
    {
      id: "title",
      label: "Tiêu đề bài viết",
      done: titleChars >= 10,
      detail: titleChars > 0 ? `${titleChars}/90 ký tự` : "Chưa nhập",
    },
    {
      id: "sapo",
      label: "Đoạn Sapo mở bài",
      done: sapoWords >= 10,
      detail: sapoWords > 0 ? `${sapoWords}/50 từ` : "Chưa nhập",
    },
    {
      id: "category",
      label: "Chuyên mục bài viết",
      done: Boolean(safeArticle.categoryId),
      detail: safeArticle.categoryName || "Chưa chọn",
    },
    {
      id: "cover",
      label: "Ảnh đại diện và nguồn",
      done: Boolean(safeArticle.coverImage?.url),
      detail: safeArticle.coverImage?.url ? "Đã gắn ảnh" : "Chưa có ảnh",
    },
  ];

  const completedCount = checklist.filter((c) => c.done).length;

  return {
    totalWords,
    bodyWords,
    sapoWords,
    titleChars,
    readingMinutes: estimateReadingMinutes(totalWords),
    checklist,
    completedCount,
    totalCount: checklist.length,
  };
}

export function validateBeforeSubmit(article) {
  if (!article) {
    return "Không tìm thấy dữ liệu bài viết để gửi duyệt";
  }
  const { checklist } = evaluatePreFlightChecklist(article);
  const missing = checklist.filter((item) => !item.done).map((item) => item.label);
  if (missing.length > 0) {
    return `Chưa đủ 4/4 mục kiểm tra trước khi gửi duyệt. Còn thiếu: ${missing.join(", ")}`;
  }
  return null;
}

export function validateImageFile(file) {
  if (!file) {
    return "Vui lòng chọn tệp ảnh hợp lệ";
  }
  if (!IMAGE_UPLOAD_RULES.ALLOWED_TYPES.includes(file.type)) {
    return "Chỉ hỗ trợ định dạng ảnh JPG, PNG hoặc WebP";
  }
  if (file.size > IMAGE_UPLOAD_RULES.MAX_SIZE_BYTES) {
    return `Dung lượng ảnh tối đa ${IMAGE_UPLOAD_RULES.MAX_SIZE_MB}MB`;
  }
  return null;
}

export function containsBase64Image(htmlOrText = "") {
  return DATA_IMAGE_REGEX.test(String(htmlOrText || ""));
}

export function extractImagesFromHtml(html = "") {
  const source = String(html || "").trim();
  if (!source || typeof DOMParser === "undefined") return [];

  try {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const imgs = Array.from(doc.querySelectorAll("img"));
    const seen = new Set();
    const results = [];

    for (const img of imgs) {
      const url = (img.getAttribute("src") || "").trim();
      if (!url || containsBase64Image(url) || seen.has(url)) continue;
      seen.add(url);

      const figure = img.closest("figure");
      const rawCaption = figure?.querySelector("figcaption")?.textContent?.trim() || "";
      const [captionPart, creditPart] = rawCaption.split(/\s+—\s+/);

      results.push({
        mediaId: null,
        url,
        caption: (captionPart || "").trim(),
        credit: (creditPart || "").trim(),
        alt: (img.getAttribute("alt") || captionPart || "Ảnh trong bài viết").trim(),
      });
    }
    return results;
  } catch {
    return [];
  }
}
