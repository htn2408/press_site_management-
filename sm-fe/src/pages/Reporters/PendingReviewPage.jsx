import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import CmsLayout from "../../components/layout/CmsLayout.jsx";
import StatCardsGrid from "../../components/common/StatCardsGrid.jsx";
import { PendingQueueList, PendingDetailPanel } from "../../components/reporters/pending/index.js";
import useReporterArticles from "../../hooks/useReporterArticles.js";

export default function PendingReviewPage() {
  const navigate = useNavigate();
  const {
    articles,
    sidebarCounts,
    isLoading,
    error,
    reload,
    addNoteById,
  } = useReporterArticles();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Chờ duyệt biên tập — CMS Tòa soạn";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const t = setTimeout(() => setFeedback(""), 3200);
    return () => clearTimeout(t);
  }, [feedback]);

  useEffect(() => {
    if (!mobileDetailOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileDetailOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileDetailOpen]);

  const queueArticles = useMemo(
    () => articles.filter((a) => a.status === "needs_revision" || a.status === "pending"),
    [articles]
  );

  const filteredQueue = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return queueArticles;
    return queueArticles.filter((a) => {
      const hay = `${a.title} ${a.category} ${a.subCategory}`.toLowerCase();
      return hay.includes(query);
    });
  }, [queueArticles, searchQuery]);

  const needsRevisionArticles = useMemo(
    () => filteredQueue.filter((a) => a.status === "needs_revision"),
    [filteredQueue]
  );

  const pendingArticles = useMemo(
    () => filteredQueue.filter((a) => a.status === "pending"),
    [filteredQueue]
  );

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && filteredQueue.some((a) => a.id === selectedId)) {
      return selectedId;
    }
    return needsRevisionArticles[0]?.id ?? pendingArticles[0]?.id ?? null;
  }, [selectedId, filteredQueue, needsRevisionArticles, pendingArticles]);

  const selectedArticle = useMemo(
    () => filteredQueue.find((a) => a.id === effectiveSelectedId) ?? null,
    [filteredQueue, effectiveSelectedId]
  );

  const ledgerStats = useMemo(() => {
    const revCount = queueArticles.filter((a) => a.status === "needs_revision").length;
    const waitCount = queueArticles.filter((a) => a.status === "pending").length;
    const urgentCount = queueArticles.filter((a) => a.priority === "urgent").length;

    return [
      {
        id: "needs-revision",
        label: "Cần sửa lại",
        value: String(revCount),
        comparison: revCount > 0 ? "Ưu tiên xử lý trước" : "Không có bài trả về",
        tone: revCount > 0 ? "accent" : "muted",
        emphasis: revCount > 0,
      },
      {
        id: "waiting-review",
        label: "Đang chờ duyệt",
        value: String(waitCount),
        comparison: waitCount > 0 ? "Đã chuyển tới Ban biên tập" : "Hàng chờ đang trống",
        tone: "muted",
        emphasis: false,
      },
      {
        id: "urgent-proposals",
        label: "Đề xuất tin nóng",
        value: String(urgentCount),
        comparison: urgentCount > 0 ? "Đề xuất duyệt nhanh" : "Không có tin khẩn",
        tone: urgentCount > 0 ? "accent" : "muted",
        emphasis: false,
      },
    ];
  }, [queueArticles]);

  const handleSelectArticle = (id) => {
    setSelectedId(id);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const handleAddNote = async (id, content) => {
    try {
      await addNoteById(id, content);
      setFeedback("Đã gửi ghi chú tới Ban biên tập");
    } catch (err) {
      setFeedback(err?.message || "Không thể gửi ghi chú");
    }
  };

  return (
    <CmsLayout
      activeNavId="pending-review"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Tìm bài trong hàng chờ"
      sidebarCounts={sidebarCounts}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">Theo dõi luồng duyệt</p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              Chờ duyệt biên tập
            </h1>
          </div>

          <p className="text-[13px] text-cms-muted tabular-nums">
            Tổng <span className="font-mono text-cms-ink-2">{queueArticles.length}</span> bài trong
            hàng chờ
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

        <StatCardsGrid stats={ledgerStats} columns={3} />

        {isLoading && articles.length === 0 ? (
          <div className="bg-cms-surface border border-cms-line rounded-xl p-10 text-center text-[13px] text-cms-muted">
            Đang tải hàng chờ biên tập...
          </div>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <PendingQueueList
              needsRevisionArticles={needsRevisionArticles}
              pendingArticles={pendingArticles}
              selectedId={effectiveSelectedId}
              onSelect={handleSelectArticle}
            />

            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
              <PendingDetailPanel
                key={selectedArticle?.id ?? "empty-desktop"}
                article={selectedArticle}
                onEdit={(item) => navigate(`/reporters/editor/${item.id}`)}
                onPreview={(item) => navigate(`/reporters/editor/${item.id}?mode=preview`)}
                onAddNote={handleAddNote}
              />
            </aside>
          </section>
        )}
      </div>

      {mobileDetailOpen && selectedArticle && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết tiến độ và trao đổi biên tập"
        >
          <div
            className="fixed inset-0 bg-cms-ink/35 transition-opacity"
            onClick={() => setMobileDetailOpen(false)}
          />
          <aside className="relative z-10 w-[88vw] max-w-[400px] h-full bg-cms-surface border-l border-cms-line shadow-[0_12px_32px_rgba(28,25,23,0.18)] overflow-hidden">
            <PendingDetailPanel
              key={selectedArticle.id}
              article={selectedArticle}
              onEdit={(item) => navigate(`/reporters/editor/${item.id}`)}
              onPreview={(item) => navigate(`/reporters/editor/${item.id}?mode=preview`)}
              onAddNote={handleAddNote}
              isDrawer
              onClose={() => setMobileDetailOpen(false)}
            />
          </aside>
        </div>
      )}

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
