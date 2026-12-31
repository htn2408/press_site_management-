export const ADMIN_SIDEBAR_GROUPS = [
  {
    id: "board",
    label: "Ban biên tập",
    items: [
      { id: "review", label: "Duyệt & phân bổ", icon: "fact_check", to: "/admin", countKey: "pendingReview", accentCount: true },
      { id: "edit_requests", label: "Đề nghị sửa", icon: "edit_note", to: "/admin/edit-requests", countKey: "openEditRequests", accentCount: true },
      { id: "approved", label: "Đã duyệt", icon: "task_alt", to: "/admin/approved", countKey: "approved" },
      { id: "returned", label: "Đã trả lại", icon: "undo", to: "/admin/returned", countKey: "returned" },
      { id: "published", label: "Đã xuất bản", icon: "public", to: "/admin/published", countKey: "published" },
    ],
  },
  {
    id: "resources",
    label: "Tư liệu",
    items: [
      { id: "media", label: "Kho ảnh và video", icon: "perm_media", to: null, countKey: null },
      { id: "analytics", label: "Thống kê và SEO", icon: "analytics", to: null, countKey: null },
    ],
  },
];

export const ADMIN_TABS = [
  { id: "review", label: "Kiểm duyệt bài", countKey: "pendingReview" },
  { id: "layout", label: "Phân bổ trang chủ", countKey: "approved" },
];

export const ADMIN_STATUS_PAGE_META = {
  approved: {
    navId: "approved",
    apiStatus: "approved",
    kicker: "Sẵn sàng lên trang",
    title: "Bài đã duyệt",
    documentTitle: "Bài đã duyệt — Ban biên tập",
    searchPlaceholder: "Tìm bài đã duyệt",
    badgeVariant: "approved",
    badgeLabel: "Đã duyệt",
    emptyTitle: "Chưa có bài viết nào ở trạng thái Đã duyệt",
    emptyHint: "Bài sau khi duyệt ở mục Duyệt & phân bổ sẽ xuất hiện tại đây",
    emptyActionTo: "/admin",
    emptyActionLabel: "Mở mục Duyệt & phân bổ",
    sortOptions: [
      { id: "newest", label: "Mới cập nhật" },
      { id: "oldest", label: "Cũ nhất trước" },
    ],
  },
  returned: {
    navId: "returned",
    apiStatus: "needs_revision",
    kicker: "Chờ phóng viên hoàn thiện",
    title: "Bài đã trả lại",
    documentTitle: "Bài đã trả lại — Ban biên tập",
    searchPlaceholder: "Tìm bài đã trả lại",
    badgeVariant: "needs_revision",
    badgeLabel: "Cần sửa lại",
    emptyTitle: "Không có bài viết nào đang bị trả lại",
    emptyHint: "Các bài yêu cầu chỉnh sửa sẽ nằm ở đây cho đến khi phóng viên gửi duyệt lại",
    emptyActionTo: "/admin",
    emptyActionLabel: "Mở mục Duyệt & phân bổ",
    sortOptions: [
      { id: "newest", label: "Mới trả lại" },
      { id: "oldest", label: "Trả lâu nhất" },
    ],
  },
  published: {
    navId: "published",
    apiStatus: "published",
    kicker: "Đang phát hành trên báo",
    title: "Bài đã xuất bản",
    documentTitle: "Bài đã xuất bản — Ban biên tập",
    searchPlaceholder: "Tìm bài đã xuất bản",
    badgeVariant: "published",
    badgeLabel: "Đã xuất bản",
    emptyTitle: "Chưa có bài viết nào được xuất bản",
    emptyHint: "Xuất bản bài từ danh sách Đã duyệt để đưa bài lên trang báo",
    emptyActionTo: "/admin/approved",
    emptyActionLabel: "Xem danh sách Đã duyệt",
    sortOptions: [
      { id: "newest", label: "Mới xuất bản" },
      { id: "views", label: "Đọc nhiều nhất" },
      { id: "oldest", label: "Cũ nhất trước" },
    ],
  },
};

export const HOMEPAGE_SLOT_MAP = [
  {
    id: "hero",
    name: "Tin nổi bật",
    hint: "4 slide",
    layout: "slides",
    slots: [
      { id: "hero-1", kind: "slide", assigned: null },
      { id: "hero-2", kind: "slide", assigned: null },
      { id: "hero-3", kind: "slide", assigned: null },
      { id: "hero-4", kind: "slide", assigned: null },
    ],
  },
  {
    id: "chinh-tri",
    name: "Chính trị",
    hint: "1 tin chính + 3 tin phụ",
    layout: "lead-and-subs",
    lead: { id: "chinh-tri-lead", kind: "lead", assigned: null },
    slots: [
      { id: "chinh-tri-sub-1", kind: "sub", assigned: null },
      { id: "chinh-tri-sub-2", kind: "sub", assigned: null },
      { id: "chinh-tri-sub-3", kind: "sub", assigned: null },
    ],
  },
  {
    id: "van-hoa",
    name: "Văn hóa",
    hint: "1 tin chính + 4 tin phụ",
    layout: "lead-and-subs",
    lead: { id: "van-hoa-lead", kind: "lead", assigned: null },
    slots: [
      { id: "van-hoa-sub-1", kind: "sub", assigned: null },
      { id: "van-hoa-sub-2", kind: "sub", assigned: null },
      { id: "van-hoa-sub-3", kind: "sub", assigned: null },
      { id: "van-hoa-sub-4", kind: "sub", assigned: null },
    ],
  },
  {
    id: "multimedia",
    name: "Multimedia + Short video",
    hint: "1 tin chính + 5 video",
    layout: "lead-and-rail",
    lead: { id: "mm-lead", kind: "lead", assigned: null },
    slots: [
      { id: "sv-1", kind: "video", assigned: null },
      { id: "sv-2", kind: "video", assigned: null },
      { id: "sv-3", kind: "video", assigned: null },
      { id: "sv-4", kind: "video", assigned: null },
      { id: "sv-5", kind: "video", assigned: null },
    ],
  },
  {
    id: "van-minh-do-thi",
    name: "Văn minh đô thị",
    hint: "3 bài đều nhau",
    layout: "equal",
    slots: [
      { id: "vmdt-1", kind: "sub", assigned: null },
      { id: "vmdt-2", kind: "sub", assigned: null },
      { id: "vmdt-3", kind: "sub", assigned: null },
    ],
  },
  {
    id: "others",
    name: "Thể thao · Du lịch · Kinh tế · Giải trí",
    hint: "thu gọn",
    layout: "equal",
    slots: [
      { id: "tt-1", kind: "sub", assigned: null },
      { id: "dl-1", kind: "sub", assigned: null },
      { id: "kt-1", kind: "sub", assigned: null },
      { id: "gt-1", kind: "sub", assigned: null },
    ],
  },
];
