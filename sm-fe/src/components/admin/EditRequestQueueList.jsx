import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import {
  EDITOR_STATUS_LABELS,
  EDIT_REQUEST_STATUS_META,
  EDIT_REQUEST_FILTER_TABS,
} from "../../constants/editorData.js";

export default function EditRequestQueueList({
  items = [],
  selectedId,
  onSelect,
  statusFilter = "open",
  onStatusFilterChange,
  isLoading = false,
}) {
  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Lọc trạng thái đề nghị sửa"
        className="flex items-center gap-1.5 flex-wrap"
      >
        {EDIT_REQUEST_FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusFilterChange?.(tab.id)}
              className={`h-8 px-3 rounded-lg text-[12px] font-medium border transition-colors cms-focus ${
                active
                  ? "bg-cms-ink text-cms-surface border-cms-ink"
                  : "bg-cms-surface text-cms-ink-2 border-cms-line hover:border-cms-line-strong hover:text-cms-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading && items.length === 0 ? (
        <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center">
          <p className="text-[13px] text-cms-muted">Đang tải danh sách đề nghị sửa…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center">
          <MaterialIcon name="inbox" className="text-[28px] text-cms-muted/60" />
          <p className="mt-2 text-[13px] text-cms-muted">
            Không có đề nghị sửa nào trong mục này.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((req) => {
            const isSelected = req.id === selectedId;
            const reqMeta = EDIT_REQUEST_STATUS_META[req.status] ?? EDIT_REQUEST_STATUS_META.open;
            const articleStatus = req.article?.status ?? req.articleStatusAtRequest;
            const articleMeta = EDITOR_STATUS_LABELS[articleStatus] ?? EDITOR_STATUS_LABELS.pending;

            return (
              <button
                key={req.id}
                type="button"
                onClick={() => onSelect(req.id)}
                aria-pressed={isSelected}
                className={`w-full text-left rounded-xl border p-4 transition-[background-color,border-color,box-shadow] duration-150 cms-focus border-l-2 ${
                  isSelected
                    ? "bg-cms-surface border-cms-line-strong border-l-cms-accent shadow-[0_1px_2px_rgba(28,25,23,0.06)]"
                    : "bg-cms-surface/70 hover:bg-cms-surface border-cms-line border-l-transparent hover:border-l-cms-line-strong"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <StatusBadge variant={reqMeta.badgeVariant}>{reqMeta.label}</StatusBadge>
                    <StatusBadge variant={articleMeta.badgeVariant}>
                      {articleMeta.label}
                    </StatusBadge>
                  </div>
                  <time className="text-[12px] leading-4 text-cms-muted tabular-nums">
                    {req.timeLabel}
                  </time>
                </div>

                <h4 className="mt-2 font-source-serif text-[16px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
                  {req.article?.title || "(Bài viết không còn tồn tại)"}
                </h4>

                <p className="mt-1.5 text-[12px] leading-5 text-cms-ink-2 line-clamp-2">
                  {req.reason}
                </p>

                <div className="mt-3 pt-2.5 border-t border-cms-line flex items-center justify-between gap-2 text-[12px] leading-4 text-cms-muted">
                  <span className="truncate">{req.requestedBy}</span>
                  <span className="truncate">{req.article?.category || "Chưa phân loại"}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
