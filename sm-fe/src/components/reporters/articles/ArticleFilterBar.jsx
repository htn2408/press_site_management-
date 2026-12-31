import MaterialIcon from "../../common/MaterialIcon.jsx";
import { ARTICLE_FILTER_TABS } from "../../../constants/reporterData.js";

const SORT_OPTIONS = [
  { id: "newest", label: "Mới cập nhật" },
  { id: "views", label: "Lượt đọc nhiều nhất" },
  { id: "oldest", label: "Cũ nhất trước" },
];

export default function ArticleFilterBar({
  statusFilter,
  onStatusChange,
  statusCounts,
  categoryFilter,
  onCategoryChange,
  categories = [],
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
}) {
  const hasActiveFilters =
    categoryFilter !== "all" || statusFilter !== "all" || Boolean(searchQuery.trim());

  return (
    <div className="border-b border-cms-line bg-cms-surface">
      <div className="px-4 pt-3 md:hidden">
        <div className="relative">
          <MaterialIcon
            name="search"
            className="text-[18px] text-cms-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tiêu đề, chuyên mục"
            aria-label="Tìm theo tiêu đề, chuyên mục"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:bg-cms-surface focus:border-cms-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="px-4 sm:px-5 flex flex-col xl:flex-row xl:items-center justify-between gap-0 xl:gap-4">
        <div
          role="tablist"
          aria-label="Lọc bài viết theo trạng thái"
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar border-b border-cms-line xl:border-b-0 pt-3 xl:pt-0"
        >
          {ARTICLE_FILTER_TABS.map((tab) => {
            const isActive = statusFilter === tab.id;
            const count = statusCounts[tab.id] ?? 0;
            const isRevision = tab.id === "needs_revision" && count > 0;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onStatusChange(tab.id)}
                className={`relative pb-3 xl:py-3.5 px-1 inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cms-accent rounded-sm after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "font-medium text-cms-ink after:scale-x-100"
                    : "font-normal text-cms-muted hover:text-cms-ink after:scale-x-0"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[12px] leading-4 tabular-nums ${
                    isRevision ? "text-cms-accent font-medium" : "text-cms-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="py-3 xl:py-2 flex flex-col sm:flex-row sm:items-center justify-between xl:justify-end gap-2 shrink-0">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Lọc theo chuyên mục"
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="h-8 px-2.5 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink focus:bg-cms-surface focus:border-cms-accent focus:outline-none min-w-0"
            >
              <option value="all">Mọi chuyên mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sắp xếp danh sách"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-8 px-2.5 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink focus:bg-cms-surface focus:border-cms-accent focus:outline-none min-w-0"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onStatusChange("all");
                onCategoryChange("all");
                onSearchChange("");
              }}
              className="self-start sm:self-auto px-1 text-[12px] leading-4 text-cms-muted hover:text-cms-ink underline underline-offset-2 cms-focus rounded whitespace-nowrap"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
