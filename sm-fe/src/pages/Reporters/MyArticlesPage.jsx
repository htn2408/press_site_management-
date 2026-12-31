import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import CmsLayout from "../../components/layout/CmsLayout.jsx";
import { ArticleFilterBar, MyArticleRow } from "../../components/reporters/articles/index.js";
import useReporterArticles from "../../hooks/useReporterArticles.js";
import useCategories from "../../hooks/useCategories.js";

const VALID_STATUSES = new Set([
  "all",
  "draft",
  "needs_revision",
  "pending",
  "approved",
  "published",
]);

export default function MyArticlesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlStatus = searchParams.get("status");
  const initialStatus = VALID_STATUSES.has(urlStatus) ? urlStatus : "all";

  const { categories } = useCategories();
  const {
    articles,
    sidebarCounts,
    isLoading,
    error,
    reload,
    submitById,
    deleteDraftById,
  } = useReporterArticles();

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const nextStatus = VALID_STATUSES.has(urlStatus) ? urlStatus : "all";
    setStatusFilter(nextStatus);
  }, [urlStatus]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Bài viết của tôi — CMS Tòa soạn";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const t = setTimeout(() => setFeedback(""), 3200);
    return () => clearTimeout(t);
  }, [feedback]);

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", nextStatus);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const statusCounts = useMemo(
    () => ({
      all: sidebarCounts.myArticles,
      draft: sidebarCounts.draft,
      needs_revision: sidebarCounts.needsRevision,
      pending: sidebarCounts.pending,
      approved: sidebarCounts.approved ?? 0,
      published: sidebarCounts.published,
    }),
    [sidebarCounts]
  );

  const visibleArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = articles.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (categoryFilter !== "all" && a.categoryId !== categoryFilter) return false;
      if (query) {
        const hay = `${a.title} ${a.category} ${a.subCategory}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "views") return (b.viewCount ?? 0) - (a.viewCount ?? 0);
      const timeA = new Date(a.updatedAtIso || 0).getTime();
      const timeB = new Date(b.updatedAtIso || 0).getTime();
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [articles, statusFilter, categoryFilter, sortBy, searchQuery]);

  const handleSubmitDraft = async (article) => {
    try {
      await submitById(article.id, { expectedVersion: article.version });
      setFeedback("Đã gửi bài lên hàng chờ Ban biên tập");
    } catch (err) {
      setFeedback(err?.message || "Không thể gửi bài lên hàng chờ");
    }
  };

  const handleDeleteDraft = async (id) => {
    try {
      await deleteDraftById(id);
      setFeedback("Đã xóa bản nháp");
    } catch (err) {
      setFeedback(err?.message || "Không thể xóa bản nháp");
    }
  };

  const activeNavId = statusFilter === "published" ? "published" : "my-articles";

  return (
    <CmsLayout
      activeNavId={activeNavId}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      sidebarCounts={sidebarCounts}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">Quản lý tác phẩm</p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              {statusFilter === "published" ? "Bài đã xuất bản" : "Bài viết của tôi"}
            </h1>
          </div>

          <p className="text-[13px] text-cms-muted tabular-nums">
            Hiển thị{" "}
            <span className="font-mono text-cms-ink-2">
              {visibleArticles.length}/{articles.length}
            </span>{" "}
            bài
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-xl border-l-2 border-l-cms-accent border border-cms-line bg-cms-surface px-4 py-3 flex items-center justify-between gap-3"
          >
            <p className="text-[13px] text-cms-ink">{error}</p>
            <button
              type="button"
              onClick={() => reload()}
              className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}

        <section className="bg-cms-surface border border-cms-line rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
          <ArticleFilterBar
            statusFilter={statusFilter}
            onStatusChange={handleStatusChange}
            statusCounts={statusCounts}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            categories={categories}
            sortBy={sortBy}
            onSortChange={setSortBy}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="divide-y divide-cms-line">
            {isLoading && articles.length === 0 ? (
              <div className="p-10 text-center text-[13px] text-cms-muted">
                Đang tải danh sách bài viết...
              </div>
            ) : visibleArticles.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-[14px] font-medium text-cms-ink">
                  Không có bài viết nào khớp với bộ lọc hiện tại
                </p>
                <p className="text-[13px] text-cms-muted">
                  Thử đổi trạng thái, chuyên mục hoặc bấm Viết bài mới ở góc trên bên phải.
                </p>
              </div>
            ) : (
              visibleArticles.map((article) => (
                <MyArticleRow
                  key={article.id}
                  article={article}
                  onEdit={(item) => navigate(`/reporters/editor/${item.id}`)}
                  onPreview={(item) => navigate(`/reporters/editor/${item.id}?mode=preview`)}
                  onSubmitDraft={handleSubmitDraft}
                  onDeleteDraft={handleDeleteDraft}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-cms-ink text-cms-surface text-[13px] shadow-[0_8px_24px_rgba(28,25,23,0.18)] whitespace-nowrap"
        >
          {feedback}
        </div>
      )}
    </CmsLayout>
  );
}
