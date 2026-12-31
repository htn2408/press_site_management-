import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import MaterialIcon from "../../components/common/MaterialIcon.jsx";
import StatCardsGrid from "../../components/common/StatCardsGrid.jsx";
import {
  AdminArticleListColumn,
  AdminArticleInspectorPanel,
  AdminArticleEditModal,
} from "../../components/admin/index.js";
import useAuth from "../../hooks/useAuth.js";
import useAdminStatusArticles from "../../hooks/useAdminStatusArticles.js";
import useCategories from "../../hooks/useCategories.js";
import useCurrentUser from "../../hooks/useCurrentUser.js";
import { ADMIN_STATUS_PAGE_META } from "../../constants/adminData.js";

export default function AdminArticlesStatusPage({ viewKey = "approved" }) {
  const meta = ADMIN_STATUS_PAGE_META[viewKey] ?? ADMIN_STATUS_PAGE_META.approved;
  const { isAdminManager } = useAuth();
  const { categories } = useCategories();
  const { dateLabel } = useCurrentUser();

  const {
    articles,
    counts,
    selectedArticle,
    selectedId,
    setSelectedId,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    isLoading,
    isMutating,
    error,
    feedback,
    setFeedback,
    reload,
    publishArticle,
  } = useAdminStatusArticles(meta.apiStatus);

  const [editingArticleId, setEditingArticleId] = useState(null);
  const [detailRefreshKey, setDetailRefreshKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = meta.documentTitle;
    return () => {
      document.title = prevTitle;
    };
  }, [meta.documentTitle]);

  const summaryStats = useMemo(() => {
    const urgentCount = articles.filter((a) => a.priority === "urgent").length;

    if (viewKey === "approved") {
      const readyCount = articles.filter(
        (a) => (a.checklistDone ?? 0) >= (a.checklistTotal ?? 4)
      ).length;
      return [
        {
          id: "approved-total",
          label: "Bài đã duyệt",
          value: String(counts.approved),
          comparison: counts.approved > 0 ? "sẵn sàng lên trang" : "chưa có bài chờ xuất bản",
          emphasis: true,
          tone: "accent",
        },
        {
          id: "approved-ready",
          label: "Đủ 4/4 kiểm tra",
          value: String(readyCount),
          comparison: `trên ${articles.length} bài đang hiển thị`,
          emphasis: false,
          tone: "positive",
        },
        {
          id: "approved-urgent",
          label: "Tin nóng ưu tiên",
          value: String(urgentCount),
          comparison: urgentCount > 0 ? "nên xuất bản sớm" : "không có tin khẩn",
          emphasis: false,
          tone: "muted",
        },
      ];
    }

    if (viewKey === "returned") {
      const notedCount = articles.filter((a) => Boolean(a.latestEditorialNote)).length;
      return [
        {
          id: "returned-total",
          label: "Đang chờ phóng viên sửa",
          value: String(counts.returned),
          comparison: counts.returned > 0 ? "chưa gửi duyệt lại" : "không có bài tồn đọng",
          emphasis: true,
          tone: "accent",
        },
        {
          id: "returned-urgent",
          label: "Tin nóng cần gấp",
          value: String(urgentCount),
          comparison: urgentCount > 0 ? "cần nhắc phóng viên" : "không có tin khẩn",
          emphasis: false,
          tone: "muted",
        },
        {
          id: "returned-noted",
          label: "Có ghi chú lý do",
          value: String(notedCount),
          comparison: `trên ${articles.length} bài đang hiển thị`,
          emphasis: false,
          tone: "muted",
        },
      ];
    }

    const totalViews = articles.reduce((sum, a) => sum + Number(a.viewCount ?? 0), 0);
    const activeCategories = new Set(articles.map((a) => a.categoryId).filter(Boolean)).size;
    return [
      {
        id: "published-total",
        label: "Bài đã xuất bản",
        value: String(counts.published),
        comparison: counts.published > 0 ? "đang hiển thị trên báo" : "chưa xuất bản bài nào",
        emphasis: true,
        tone: "positive",
      },
      {
        id: "published-views",
        label: "Tổng lượt đọc",
        value: totalViews.toLocaleString("vi-VN"),
        comparison: `trên ${articles.length} bài đang lọc`,
        emphasis: false,
        tone: "muted",
      },
      {
        id: "published-cats",
        label: "Chuyên mục phủ sóng",
        value: String(activeCategories),
        comparison: activeCategories > 0 ? "chuyên mục có bài đăng" : "chưa có dữ liệu",
        emphasis: false,
        tone: "muted",
      },
    ];
  }, [viewKey, articles, counts]);

  const handlePublish = async (article) => {
    try {
      await publishArticle(article);
    } catch (err) {
      setFeedback(err?.message || "Không thể xuất bản bài viết lúc này");
    }
  };

  const handleSavedEdit = async () => {
    setDetailRefreshKey((k) => k + 1);
    await reload({ silent: true });
    setFeedback(
      viewKey === "published"
        ? "Đã lưu chỉnh sửa và công bố đính chính bài viết"
        : "Đã lưu chỉnh sửa bài viết (kèm lịch sử biên tập)"
    );
  };

  return (
    <AdminLayout
      activeNavId={meta.navId}
      searchQuery={searchQuery}
      searchPlaceholder={meta.searchPlaceholder}
      onSearchChange={setSearchQuery}
      sidebarCounts={counts}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">
              {dateLabel} · {meta.kicker}
            </p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              {meta.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-[13px] text-cms-muted">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                error ? "bg-cms-accent" : "bg-cms-positive"
              }`}
            />
            <span>
              {error ? "Mất kết nối máy chủ" : isLoading ? "Đang đồng bộ..." : "Đã đồng bộ MySQL"}
            </span>
          </div>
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

        <StatCardsGrid stats={summaryStats} columns={3} />

        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-cms-line border-l-2 border-l-cms-accent bg-cms-surface px-4 py-3 text-[13px] text-cms-ink"
          >
            {feedback}
          </div>
        )}

        {!isLoading && articles.length === 0 && categoryFilter === "all" && !searchQuery.trim() ? (
          <section className="bg-cms-surface border border-cms-line rounded-xl px-6 py-16 text-center space-y-3 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <MaterialIcon name="inbox" className="text-[24px] text-cms-muted/70" />
            <div className="space-y-1">
              <p className="text-[15px] font-medium text-cms-ink">{meta.emptyTitle}</p>
              <p className="text-[13px] text-cms-muted max-w-md mx-auto">{meta.emptyHint}</p>
            </div>
            {meta.emptyActionTo && (
              <div className="pt-2">
                <Link
                  to={meta.emptyActionTo}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-cms-line-strong bg-cms-bg hover:bg-cms-raised text-[13px] font-medium text-cms-ink no-underline transition-colors duration-150 cms-focus"
                >
                  <span>{meta.emptyActionLabel}</span>
                </Link>
              </div>
            )}
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] gap-5 items-start">
            <AdminArticleListColumn
              viewKey={viewKey}
              meta={meta}
              articles={articles}
              selectedId={selectedId}
              onSelect={setSelectedId}
              categories={categories}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              isLoading={isLoading}
            />

            <AdminArticleInspectorPanel
              viewKey={viewKey}
              meta={meta}
              article={selectedArticle}
              refreshKey={detailRefreshKey}
              isMutating={isMutating}
              canPublish={isAdminManager}
              onEditArticle={(item) => setEditingArticleId(item?.id ?? null)}
              onPublishArticle={handlePublish}
            />
          </div>
        )}
      </div>

      {editingArticleId && (
        <AdminArticleEditModal
          articleId={editingArticleId}
          onClose={() => setEditingArticleId(null)}
          onSaved={handleSavedEdit}
        />
      )}
    </AdminLayout>
  );
}
