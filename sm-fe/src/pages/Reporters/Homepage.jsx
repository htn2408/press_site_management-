import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import CmsLayout from "../../components/layout/CmsLayout.jsx";
import StatCardsGrid from "../../components/common/StatCardsGrid.jsx";
import {
  RecentArticlesPanel,
  EditorialNotesPanel,
} from "../../components/reporters/index.js";
import useArticleFilter from "../../hooks/useArticleFilter.js";
import useReporterArticles from "../../hooks/useReporterArticles.js";
import useCurrentUser from "../../hooks/useCurrentUser.js";

export default function ReporterHomepage() {
  const navigate = useNavigate();
  const { articles, sidebarCounts, isLoading, error, reload } = useReporterArticles();
  const { dateLabel } = useCurrentUser();

  const { statusFilter, setStatusFilter, searchQuery, setSearchQuery, filteredArticles } =
    useArticleFilter(articles);

  const liveStats = useMemo(
    () => [
      {
        id: "draft",
        label: "Bản nháp",
        value: String(sidebarCounts.draft),
        comparison: sidebarCounts.draft > 0 ? "đang viết" : "chưa có bản nháp",
        emphasis: false,
        tone: "muted",
      },
      {
        id: "pending",
        label: "Chờ duyệt biên tập",
        value: String(sidebarCounts.pendingReview),
        comparison:
          sidebarCounts.needsRevision > 0
            ? `${sidebarCounts.needsRevision} bài cần sửa lại`
            : "theo dõi hàng chờ duyệt",
        emphasis: true,
        tone: "accent",
      },
      {
        id: "published",
        label: "Đã xuất bản",
        value: String(sidebarCounts.published),
        comparison: "đã xuất bản trên hệ thống",
        emphasis: false,
        tone: "positive",
      },
      {
        id: "all",
        label: "Tổng số bài",
        value: String(sidebarCounts.myArticles),
        comparison:
          sidebarCounts.approved > 0
            ? `${sidebarCounts.approved} bài đã duyệt`
            : "tất cả bài của bạn",
        emphasis: false,
        tone: "muted",
      },
    ],
    [sidebarCounts]
  );

  const recentNotes = useMemo(() => {
    const all = [];
    for (const article of articles) {
      for (const note of article.internalNotes ?? []) {
        all.push({ ...note, articleTitle: article.title });
      }
    }
    return all
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
      .slice(0, 8);
  }, [articles]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Bàn biên tập — CMS Tòa soạn";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <CmsLayout
      activeNavId="home"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      sidebarCounts={sidebarCounts}
      onCreateArticle={() => navigate("/reporters/editor")}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">{dateLabel}</p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              Bàn biên tập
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

        <StatCardsGrid stats={liveStats} />

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <RecentArticlesPanel
            articles={filteredArticles}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            onEdit={(article) =>
              navigate(
                article.status === "pending" || article.status === "published"
                  ? `/reporters/editor/${article.id}?mode=preview`
                  : `/reporters/editor/${article.id}`
              )
            }
            onPreview={(article) => navigate(`/reporters/editor/${article.id}?mode=preview`)}
          />
          <EditorialNotesPanel notes={recentNotes} />
        </section>
      </div>
    </CmsLayout>
  );
}
