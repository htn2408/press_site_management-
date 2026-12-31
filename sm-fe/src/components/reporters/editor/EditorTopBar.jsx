import { Link } from "react-router-dom";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import StatusBadge from "../../common/StatusBadge.jsx";
import { EDITOR_STATUS_LABELS } from "../../../constants/editorData.js";

export default function EditorTopBar({
  status,
  saveState,
  lastSavedClock,
  mode,
  onModeChange,
  inspectorOpen,
  onToggleInspector,
  onManualSave,
  onRetrySave,
  onPrimaryAction,
}) {
  const statusMeta = EDITOR_STATUS_LABELS[status] ?? EDITOR_STATUS_LABELS.draft;
  const isPendingLocked = status === "pending";
  const isApprovedLocked = status === "approved";
  const isPublishedLocked = status === "published";
  const isReadOnly = isPendingLocked || isApprovedLocked || isPublishedLocked;

  const primaryLabel = isReadOnly ? "Đề nghị sửa" : "Gửi duyệt";

  const saveLabel = isPublishedLocked
    ? "Chỉ đọc"
    : isApprovedLocked
      ? "Chỉ đọc"
      : isPendingLocked
        ? "Đã gửi duyệt · Khóa"
        : saveState === "conflict"
          ? "Xung đột phiên bản"
          : saveState === "error"
            ? "Lỗi lưu"
            : saveState === "saving"
              ? "Đang lưu..."
              : saveState === "idle"
                ? "Có thay đổi chưa lưu"
                : lastSavedClock
                  ? `Đã lưu ${lastSavedClock}`
                  : "Chưa lưu";

  return (
    <header className="fixed top-0 left-0 w-full z-50 h-14 bg-cms-surface border-b border-cms-line px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          to="/reporters"
          className="inline-flex items-center gap-1.5 h-8 px-2 -ml-2 rounded-lg text-cms-ink-2 hover:text-cms-ink hover:bg-cms-raised/80 text-[13px] font-medium no-underline transition-colors duration-150 cms-focus shrink-0"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span className="hidden sm:inline">Bàn biên tập</span>
        </Link>

        <span aria-hidden="true" className="h-4 w-px bg-cms-line shrink-0" />

        <div className="flex items-center gap-2.5 min-w-0">
          <StatusBadge variant={statusMeta.badgeVariant} className="shrink-0">
            {statusMeta.label}
          </StatusBadge>
          <span
            className={`hidden sm:inline text-[12px] leading-4 tabular-nums truncate ${
              saveState === "error" || saveState === "conflict"
                ? "text-cms-accent font-medium"
                : "text-cms-muted font-mono"
            }`}
          >
            {saveLabel}
          </span>
          {!isReadOnly && saveState === "error" && (
            <button
              type="button"
              onClick={onRetrySave}
              className="text-[12px] leading-4 font-medium text-cms-accent hover:underline cms-focus rounded px-1 shrink-0"
            >
              Thử lưu lại
            </button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Chế độ xem bài viết"
        className="hidden md:flex items-center h-full gap-6"
      >
        {[
          { id: "edit", label: "Soạn thảo" },
          { id: "preview", label: "Xem trước" },
        ].map((tab) => {
          const isActive = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onModeChange(tab.id)}
              className={`relative h-full inline-flex items-center text-[13px] whitespace-nowrap transition-colors duration-150 cms-focus after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? "font-medium text-cms-ink after:scale-x-100"
                  : "font-normal text-cms-muted hover:text-cms-ink after:scale-x-0"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isReadOnly && (
          <button
            type="button"
            disabled={saveState === "saving"}
            onClick={onManualSave}
            title="Lưu bản nháp (Ctrl+S)"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 disabled:opacity-60 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
          >
            <MaterialIcon name="save" className="text-[16px] text-cms-muted" />
            <span>Lưu nháp</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleInspector}
          aria-expanded={inspectorOpen}
          aria-label={inspectorOpen ? "Thu gọn cột thuộc tính" : "Mở cột thuộc tính"}
          title={inspectorOpen ? "Chế độ tập trung (Ẩn cột phải)" : "Hiện cột thuộc tính"}
          className={`inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg border text-[13px] font-medium cms-btn cms-focus ${
            inspectorOpen
              ? "border-cms-line-strong bg-cms-raised/80 text-cms-ink"
              : "border-cms-line bg-cms-surface hover:bg-cms-raised/70 text-cms-ink-2 hover:text-cms-ink"
          }`}
        >
          <MaterialIcon name="dock_to_left" className="text-[18px]" />
          <span className="hidden xl:inline">{inspectorOpen ? "Tập trung" : "Thuộc tính"}</span>
        </button>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
        >
          <span>{primaryLabel}</span>
        </button>
      </div>
    </header>
  );
}
