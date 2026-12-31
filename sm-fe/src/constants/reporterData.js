export const CMS_SIDEBAR_GROUPS = [
  {
    id: "workspace",
    label: "Tòa soạn",
    items: [
      { id: "home", label: "Bàn biên tập", icon: "home", to: "/reporters", countKey: null },
      {
        id: "my-articles",
        label: "Bài viết của tôi",
        icon: "article",
        to: "/reporters/articles",
        countKey: "myArticles",
        accentCount: false,
      },
      {
        id: "pending-review",
        label: "Chờ duyệt biên tập",
        icon: "fact_check",
        to: "/reporters/pending",
        countKey: "pendingReview",
        accentCount: true,
      },
      {
        id: "published",
        label: "Đã xuất bản",
        icon: "public",
        to: "/reporters/articles?status=published",
        countKey: null,
      },
    ],
  },
  {
    id: "resources",
    label: "Tư liệu",
    items: [
      {
        id: "media",
        label: "Kho ảnh và video",
        icon: "perm_media",
        to: "/reporters",
        countKey: null,
      },
      {
        id: "analytics",
        label: "Thống kê và SEO",
        icon: "analytics",
        to: "/reporters",
        countKey: null,
      },
    ],
  },
];

export const ARTICLE_FILTER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "draft", label: "Bản nháp" },
  { id: "needs_revision", label: "Cần sửa lại" },
  { id: "pending", label: "Chờ duyệt" },
  { id: "approved", label: "Đã duyệt" },
  { id: "published", label: "Đã xuất bản" },
];

export const ARTICLE_STATUS_META = {
  draft: { label: "Bản nháp", variant: "draft" },
  needs_revision: { label: "Cần sửa lại", variant: "needs_revision" },
  pending: { label: "Chờ duyệt", variant: "pending" },
  approved: { label: "Đã duyệt", variant: "approved" },
  published: { label: "Đã xuất bản", variant: "published" },
};
