export const ROLE_LABELS_VI = {
  reporter: "Phóng viên",
  editor: "Biên tập viên",
  managing_editor: "Trưởng ban biên tập",
  admin: "Quản trị viên",
};

export const STATUS_LABELS_VI = {
  draft: "Bản nháp",
  pending: "Chờ duyệt",
  needs_revision: "Cần sửa lại",
  approved: "Đã duyệt",
  scheduled: "Hẹn giờ xuất bản",
  published: "Đã xuất bản",
  archived: "Lưu trữ",
};

export function getStatusLabelVi(status) {
  return STATUS_LABELS_VI[status] || "không xác định";
}
