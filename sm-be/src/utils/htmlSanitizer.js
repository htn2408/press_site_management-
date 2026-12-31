import sanitizeHtml from "sanitize-html";
import { BadRequestError } from "../errors/AppErrors.js";

const SANITIZE_OPTIONS = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "h2",
    "h3",
    "blockquote",
    "ul",
    "ol",
    "li",
    "a",
    "figure",
    "figcaption",
    "img",
  ],
  allowedAttributes: {
    a: ["href", "rel", "target"],
    figure: ["data-news-image", "data-caption", "data-credit", "class"],
    img: ["src", "alt", "class"],
  },
  allowedClasses: {
    figure: ["cms-figure"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: {
    img: ["http", "https"],
    a: ["http", "https", "mailto"],
  },
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      rel: "noopener noreferrer",
      target: "_blank",
    }),
  },
};

const DATA_IMAGE_REGEX = /data:image\/[a-z0-9.+-]+;base64,/i;

function assertSafeUrl(url, fieldLabel) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";

  if (DATA_IMAGE_REGEX.test(trimmed) || /^data:/i.test(trimmed)) {
    throw new BadRequestError(
      `Không hỗ trợ chèn ${fieldLabel} dạng base64/data URI, vui lòng tải ảnh lên kho tư liệu`
    );
  }
  if (/^(javascript|vbscript):/i.test(trimmed)) {
    throw new BadRequestError(`Đường dẫn ${fieldLabel} không hợp lệ`);
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new BadRequestError(`Đường dẫn ${fieldLabel} phải bắt đầu bằng http:// hoặc https://`);
  }
  return trimmed;
}

export function sanitizeArticleHtml(rawHtml = "") {
  const input = String(rawHtml || "");
  if (DATA_IMAGE_REGEX.test(input)) {
    throw new BadRequestError(
      "Không hỗ trợ dán ảnh base64 trực tiếp vào bài viết, vui lòng tải ảnh lên kho tư liệu"
    );
  }
  return sanitizeHtml(input, SANITIZE_OPTIONS);
}

export function sanitizeTiptapJson(node) {
  if (!node || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    return node.map(sanitizeTiptapJson);
  }

  const copy = { ...node };

  if (Array.isArray(copy.marks)) {
    copy.marks = copy.marks
      .map((mark) => {
        if (mark?.type === "link" && mark.attrs?.href) {
          const href = String(mark.attrs.href).trim();
          if (/^(javascript|vbscript|data):/i.test(href)) {
            return null;
          }
        }
        return mark;
      })
      .filter(Boolean);
  }

  if ((copy.type === "newsImage" || copy.type === "image") && copy.attrs?.src) {
    copy.attrs = {
      ...copy.attrs,
      src: assertSafeUrl(copy.attrs.src, "ảnh trong bài viết"),
    };
  }

  if (Array.isArray(copy.content)) {
    copy.content = copy.content.map(sanitizeTiptapJson);
  }

  return copy;
}

export function sanitizeExternalImageUrl(url, fieldLabel = "ảnh") {
  return assertSafeUrl(url, fieldLabel);
}
