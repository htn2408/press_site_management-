import { NAV_ITEMS } from "./navData.js";
import { toVietnameseSlug } from "../utils/slugify.js";

function buildFallbackCategories() {
  const usedSubIds = new Set();
  return NAV_ITEMS.map((item) => {
    const parentSlug = toVietnameseSlug(item.label);
    const parentId = `cat_${parentSlug.replace(/-/g, "_")}`;
    return {
      id: parentId,
      name: item.label,
      slug: parentSlug,
      subCategories: item.children.map((child) => {
        const childSlug = toVietnameseSlug(child);
        const baseSubId = `sub_${childSlug.replace(/-/g, "_")}`;
        const subId = usedSubIds.has(baseSubId)
          ? `sub_${parentSlug.replace(/-/g, "_")}_${childSlug.replace(/-/g, "_")}`
          : baseSubId;
        usedSubIds.add(subId);
        return {
          id: subId,
          name: child,
          slug: `${parentSlug}-${childSlug}`,
        };
      }),
    };
  });
}

export const ARTICLE_CATEGORIES = buildFallbackCategories();

export const ARTICLE_PRIORITIES = [
  { id: "normal", label: "Bình thường", hint: "Xếp theo thứ tự hàng chờ biên tập" },
  { id: "urgent", label: "Tin nóng cần duyệt sớm", hint: "Đề xuất Ban biên tập ưu tiên xem trước" },
];

export const EDITOR_STATUS_LABELS = {
  draft: { label: "Bản nháp", badgeVariant: "draft" },
  needs_revision: { label: "Cần sửa lại", badgeVariant: "needs_revision" },
  pending: { label: "Chờ duyệt", badgeVariant: "pending" },
  approved: { label: "Đã duyệt", badgeVariant: "approved" },
  published: { label: "Đã xuất bản", badgeVariant: "published" },
};

export const EDIT_REQUEST_STATUS_META = {
  open: { label: "Chờ xử lý", badgeVariant: "pending" },
  resolved: { label: "Đã xử lý", badgeVariant: "published" },
  dismissed: { label: "Từ chối", badgeVariant: "needs_revision" },
};

export const EDIT_REQUEST_FILTER_TABS = [
  { id: "open", label: "Chờ xử lý" },
  { id: "resolved", label: "Đã xử lý" },
  { id: "dismissed", label: "Từ chối" },
  { id: "all", label: "Tất cả" },
];

export function createEmptyArticle(penName = "") {
  const defaultCat = ARTICLE_CATEGORIES[1] ?? ARTICLE_CATEGORIES[0];
  const defaultSub = defaultCat?.subCategories?.[0] ?? null;
  const now = new Date().toISOString();

  return {
    id: null,
    status: "draft",
    version: 1,
    priority: "normal",
    title: "",
    slug: "",
    sapo: "",
    categoryId: defaultCat?.id ?? "",
    categoryName: defaultCat?.name ?? "",
    subCategoryId: defaultSub?.id ?? "",
    subCategoryName: defaultSub?.name ?? "",
    coverImage: null,
    author: {
      penName,
      coAuthors: "",
    },
    contentJson: { type: "doc", content: [{ type: "paragraph" }] },
    contentHtml: "",
    seo: {
      metaTitle: "",
      metaDescription: "",
      tags: [],
    },
    internalNotes: [],
    revisions: [],
    corrections: [],
    editRequests: [],
    updatedAtLabel: "Chưa lưu",
    updatedAt: now,
  };
}
