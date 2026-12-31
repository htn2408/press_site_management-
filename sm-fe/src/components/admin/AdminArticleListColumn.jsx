import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";

export default function AdminArticleListColumn({
  viewKey,
  meta,
  articles = [],
  selectedId,
  onSelect,
  categories = [],
  categoryFilter = "all",
  onCategoryChange,
  sortBy = "newest",
  onSortChange,
  isLoading = false,
}) {
  const isReturned = viewKey === "returned";
  const isPublished = viewKey === "published";
  const isApproved = viewKey === "approved";

  return (
    <div className="space-y-3">
      <div className="bg-cms-surface border border-cms-line rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <select
          aria-label="Lọc theo chuyên mục"
          value={categoryFilter}
          onChange={(e) => onCategoryChange?.(e.target.value)}
          className="flex-1 h-8 px-3 rounded-md bg-cms-bg border border-cms-line text-[12px] text-cms-ink focus:border-cms-accent focus:outline-none cms-focus"
        >
          <option value="all">Tất cả chuyên mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sắp xếp danh sách"
          value={sortBy}
          onChange={(e) => onSortChange?.(e.target.value)}
          className="sm:w-40 h-8 px-3 rounded-md bg-cms-bg border border-cms-line text-[12px] text-cms-ink focus:border-cms-accent focus:outline-none cms-focus"
        >
          {(meta.sortOptions ?? []).map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between px-1 text-[12px] leading-4 text-cms-muted">
        <span className="font-medium">{meta.title}</span>
        <span className="font-mono tabular-nums">{articles.length} bài</span>
      </div>

      {isLoading && articles.length === 0 ? (
        <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center">
          <p className="text-[13px] text-cms-muted">Đang tải danh sách bài viết…</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-cms-surface border border-cms-line rounded-xl p-8 text-center space-y-2">
          <MaterialIcon name="inbox" className="text-[24px] text-cms-muted/70" />
          <p className="text-[13px] font-medium text-cms-ink">Không có bài viết phù hợp bộ lọc</p>
          <p className="text-[12px] leading-4 text-cms-muted">
            Thử đổi chuyên mục hoặc xóa từ khóa tìm kiếm
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => {
            const isSelected = article.id === selectedId;
            const checksDone = article.checklistDone ?? 0;
            const checksTotal = article.checklistTotal ?? 4;

            return (
              <button
                key={article.id}
                type="button"
                onClick={() => onSelect(article.id)}
                aria-pressed={isSelected}
                className={`group w-full text-left rounded-xl border p-4 transition-colors duration-150 cms-focus border-l-2 ${
                  isSelected
                    ? "bg-cms-surface border-cms-line-strong border-l-cms-accent shadow-[0_1px_3px_rgba(28,25,23,0.06)]"
                    : "bg-cms-surface/80 hover:bg-cms-surface border-cms-line border-l-transparent hover:border-l-cms-line-strong"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-16 aspect-[3/2] rounded-md overflow-hidden shrink-0 flex items-center justify-center ${
                      article.coverImageUrl
                        ? "border border-cms-line bg-cms-bg"
                        : "border border-dashed border-cms-line-strong/70 bg-cms-bg/60"
                    }`}
                  >
                    {article.coverImageUrl ? (
                      <img
                        src={article.coverImageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover block"
                      />
                    ) : (
                      <MaterialIcon name="image" className="text-[16px] text-cms-muted/70" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <StatusBadge variant="category">{article.category}</StatusBadge>
                        {article.priority === "urgent" && !isPublished && (
                          <span className="text-[12px] leading-4 font-medium text-cms-accent">
                            Tin nóng
                          </span>
                        )}
                      </div>
                      <time className="text-[12px] leading-4 text-cms-muted tabular-nums shrink-0">
                        {article.updatedAt}
                      </time>
                    </div>

                    <h3 className="font-source-serif text-[16px] leading-[1.35] font-medium text-cms-ink line-clamp-2 group-hover:text-cms-accent transition-colors duration-150">
                      {article.title}
                    </h3>
                  </div>
                </div>

                {isReturned && article.latestEditorialNote && (
                  <p className="mt-3 pl-3 border-l-2 border-cms-accent/60 text-[12px] leading-5 text-cms-ink-2 line-clamp-2">
                    <span className="font-medium text-cms-ink">
                      {article.latestEditorialNote.authorName}:
                    </span>{" "}
                    {article.latestEditorialNote.content}
                  </p>
                )}

                <div className="mt-3 pt-3 border-t border-cms-line flex items-center justify-between gap-2 text-[12px] leading-4 text-cms-muted tabular-nums">
                  <span className="truncate">{article.authorName}</span>

                  {isPublished && (
                    <span className="shrink-0">
                      <span className="font-mono text-cms-ink-2">
                        {(article.viewCount ?? 0).toLocaleString("vi-VN")}
                      </span>{" "}
                      lượt đọc
                    </span>
                  )}

                  {isApproved && (
                    <span className="shrink-0">
                      Kiểm tra{" "}
                      <span
                        className={`font-mono ${
                          checksDone >= checksTotal ? "text-cms-positive" : "text-cms-warning"
                        }`}
                      >
                        {checksDone}/{checksTotal}
                      </span>
                    </span>
                  )}

                  {isReturned && (
                    <span className="shrink-0 font-mono text-cms-ink-2">
                      {article.wordCount} từ
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
