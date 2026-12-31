import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { ARTICLE_FILTER_TABS, ARTICLE_STATUS_META } from "../../constants/reporterData.js";

export default function RecentArticlesPanel({
  articles,
  activeFilter,
  onFilterChange,
  onEdit,
  onPreview,
}) {
  return (
    <div className="xl:col-span-8 bg-cms-surface border border-cms-line rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
      <div className="px-4 sm:px-5 pt-4 border-b border-cms-line flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
        <h2 className="text-[15px] leading-5 font-medium text-cms-ink pb-0.5 sm:pb-3">
          Bài viết gần đây
        </h2>

        <div
          className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Lọc trạng thái bài viết"
        >
          {ARTICLE_FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(tab.id)}
                className={`relative pb-3 px-0.5 text-[13px] whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cms-accent rounded-sm after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
      </div>

      <div className="divide-y divide-cms-line">
        {articles.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-cms-muted">
            Không có bài viết nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          articles.map((article) => {
            const statusMeta = ARTICLE_STATUS_META[article.status] ?? {
              label: article.status,
              variant: "draft",
            };

            return (
              <article
                key={article.id}
                className="px-4 sm:px-5 py-4 border-l-2 border-l-transparent hover:border-l-cms-accent hover:bg-cms-raised/45 transition-[background-color,border-color] duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <StatusBadge variant="category">{article.category}</StatusBadge>
                    <StatusBadge variant={statusMeta.variant}>{statusMeta.label}</StatusBadge>
                    <time className="font-mono text-[12px] leading-4 text-cms-muted tabular-nums">
                      {article.updatedAt}
                    </time>
                  </div>

                  <h3 className="font-source-serif text-[17px] sm:text-[18px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
                    {article.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit?.(article)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
                  >
                    <MaterialIcon name="edit" className="text-[16px] text-cms-muted" />
                    <span>Chỉnh sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreview?.(article)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink-2 hover:text-cms-ink text-[13px] font-normal cms-btn cms-focus"
                  >
                    <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
                    <span>Xem trước</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
