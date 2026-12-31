import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";

export default function ReviewQueueList({ articles = [], selectedId, onSelect, isLoading = false }) {
  if (isLoading && articles.length === 0) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center">
        <p className="text-[13px] text-cms-muted">Đang tải hàng chờ duyệt…</p>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center">
        <MaterialIcon name="inbox" className="text-[28px] text-cms-muted/60" />
        <p className="mt-2 text-[13px] text-cms-muted">
          Không có bài nào chờ duyệt. Hàng chờ đang trống.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <h3 className="text-[13px] font-medium text-cms-muted px-1">
        Hàng chờ ({articles.length})
      </h3>

      {articles.map((article) => {
        const isSelected = article.id === selectedId;
        const checksDone = article.checklistDone ?? 0;
        const checksTotal = article.checklistTotal ?? 0;

        return (
          <button
            key={article.id}
            type="button"
            onClick={() => onSelect(article.id)}
            aria-pressed={isSelected}
            className={`w-full text-left rounded-xl border p-4 transition-[background-color,border-color,box-shadow] duration-150 cms-focus border-l-2 ${
              isSelected
                ? "bg-cms-surface border-cms-line-strong border-l-cms-accent shadow-[0_1px_2px_rgba(28,25,23,0.06)]"
                : "bg-cms-surface/70 hover:bg-cms-surface border-cms-line border-l-transparent hover:border-l-cms-line-strong"
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge variant="category">{article.category}</StatusBadge>
                <StatusBadge variant="pending">Chờ duyệt</StatusBadge>
                {article.priority === "urgent" && (
                  <span className="text-[12px] leading-4 font-medium text-cms-accent">Tin nóng</span>
                )}
              </div>
              <time className="text-[12px] leading-4 text-cms-muted tabular-nums">
                {article.updatedAt}
              </time>
            </div>

            <h4 className="mt-2 font-source-serif text-[17px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
              {article.title}
            </h4>

            <div className="mt-3 pt-3 border-t border-cms-line flex items-center justify-between gap-3 text-[12px] leading-4 text-cms-muted tabular-nums">
              <span>
                Kiểm tra{" "}
                <span
                  className={`font-mono ${
                    checksTotal > 0 && checksDone === checksTotal
                      ? "text-cms-positive"
                      : "text-cms-ink-2"
                  }`}
                >
                  {checksDone}/{checksTotal}
                </span>
              </span>
              <span className="truncate">
                {article.authorName} · {article.wordCount} từ
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
