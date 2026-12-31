import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import StatCardsGrid from "../../components/common/StatCardsGrid.jsx";
import {
  ReviewQueueList,
  ReviewDetailPanel,
  AdminArticleEditModal,
  SlotMap,
  ApprovedPool,
} from "../../components/admin/index.js";
import useAuth from "../../hooks/useAuth.js";
import useReviewQueue from "../../hooks/useReviewQueue.js";
import useHomepageSlots from "../../hooks/useHomepageSlots.js";
import useCurrentUser from "../../hooks/useCurrentUser.js";
import { ADMIN_TABS } from "../../constants/adminData.js";

export default function EditorBoardPage() {
  const { isAdminManager } = useAuth();
  const [activeTab, setActiveTab] = useState("review");
  const [editingTarget, setEditingTarget] = useState(null);
  const [detailRefreshKey, setDetailRefreshKey] = useState(0);

  const {
    queue,
    selectedArticle,
    setSelectedId,
    searchQuery,
    setSearchQuery,
    approve,
    returnToReporter,
    counts,
    isLoading,
    error,
    feedback,
    setFeedback,
    reload,
  } = useReviewQueue();

  const homepage = useHomepageSlots({ enabled: isAdminManager });
  const { dateLabel } = useCurrentUser();

  const visibleTabs = useMemo(
    () => (isAdminManager ? ADMIN_TABS : ADMIN_TABS.filter((t) => t.id === "review")),
    [isAdminManager]
  );

  const effectiveTab = isAdminManager ? activeTab : "review";

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Duyệt & phân bổ — Ban biên tập";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 3500);
    return () => clearTimeout(timer);
  }, [feedback, setFeedback]);

  const liveStats = useMemo(
    () => [
      {
        id: "pending",
        label: "Chờ duyệt",
        value: String(counts.pending),
        comparison: counts.pending > 0 ? "cần xử lý" : "hàng chờ trống",
        emphasis: true,
        tone: "accent",
      },
      {
        id: "returned",
        label: "Cần sửa lại",
        value: String(counts.returned),
        comparison: counts.returned > 0 ? "đã trả về phóng viên" : "không có bài bị trả lại",
        emphasis: false,
        tone: "muted",
      },
      {
        id: "approved",
        label: "Đã duyệt",
        value: String(counts.approved),
        comparison: counts.approved > 0 ? "sẵn sàng xuất bản" : "chưa có bài đã duyệt",
        emphasis: false,
        tone: "muted",
      },
      {
        id: "published",
        label: "Đã xuất bản",
        value: String(counts.published),
        comparison: counts.published > 0 ? "đang chạy trên trang" : "chưa xuất bản bài nào",
        emphasis: false,
        tone: "positive",
      },
    ],
    [counts]
  );

  const tabCounts = {
    pendingReview: counts.pending,
    approved: counts.published,
  };

  const handleOpenEditFromReview = (article) => {
    if (!article?.id) return;
    setEditingTarget({ articleId: article.id, editRequest: null });
  };

  const handleAdminArticleSaved = async () => {
    setDetailRefreshKey((k) => k + 1);
    await reload({ silent: true });
    if (isAdminManager) {
      homepage.reload();
    }
    setFeedback("Đã lưu chỉnh sửa bài viết (kèm lịch sử biên tập)");
  };

  const handleApprove = async (article, note) => {
    try {
      await approve(article, note);
    } catch (err) {
      setFeedback(err?.message || "Không thể duyệt bài");
    }
  };

  const handleReturn = async (article, note) => {
    try {
      await returnToReporter(article, note);
    } catch (err) {
      setFeedback(err?.message || "Không thể trả lại bài");
    }
  };

  const handlePickPoolArticle = (article) => {
    if (homepage.selectedSlot) {
      const res = homepage.assignArticleToSlot(homepage.selectedSlot, article);
      if (!res.ok) {
        setFeedback(res.reason);
      } else {
        setFeedback(
          `Đã ghim vào ${homepage.selectedSlot.sectionName} (${homepage.selectedSlot.label}) — bấm "Lưu & áp dụng" để cập nhật trang chủ.`
        );
      }
      return;
    }
    homepage.setPickedArticle((cur) => (cur?.id === article.id ? null : article));
  };

  const handleSlotClick = (slot) => {
    if (homepage.pickedArticle) {
      const res = homepage.assignArticleToSlot(slot, homepage.pickedArticle);
      if (!res.ok) {
        setFeedback(res.reason);
      } else {
        setFeedback(
          `Đã ghim bài vào ${slot.label} — bấm "Lưu & áp dụng" để cập nhật trang chủ.`
        );
      }
      return;
    }
    homepage.setSelectedSlotKey((cur) => (cur === slot.slotKey ? null : slot.slotKey));
  };

  const handleSaveSlots = async () => {
    const res = await homepage.saveChanges();
    if (res.ok) {
      setFeedback(`Đã lưu và áp dụng ${res.saved} vị trí lên trang chủ.`);
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const activeError = effectiveTab === "layout" ? homepage.error || error : error;

  return (
    <AdminLayout
      activeNavId="review"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      sidebarCounts={counts}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">{dateLabel}</p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              {isAdminManager ? "Duyệt & phân bổ" : "Kiểm duyệt bài viết"}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-[13px] text-cms-muted">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                activeError ? "bg-cms-accent" : "bg-cms-positive"
              }`}
            />
            <span>
              {activeError
                ? "Mất kết nối máy chủ"
                : isLoading || homepage.isLoading
                  ? "Đang đồng bộ..."
                  : "Đã đồng bộ MySQL"}
            </span>
          </div>
        </section>

        {activeError && (
          <div
            role="alert"
            className="rounded-xl border-l-2 border-l-cms-accent border border-cms-line bg-cms-surface px-4 py-3 flex items-center justify-between gap-3"
          >
            <p className="text-[13px] text-cms-ink">{activeError}</p>
            <button
              type="button"
              onClick={() => (effectiveTab === "layout" ? homepage.reload() : reload())}
              className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}

        <StatCardsGrid stats={liveStats} />

        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-cms-line border-l-2 border-l-cms-accent bg-cms-surface px-4 py-3 text-[13px] text-cms-ink"
          >
            {feedback}
          </div>
        )}

        <div
          role="tablist"
          aria-label="Chế độ làm việc"
          className="flex items-center gap-7 border-b border-cms-line"
        >
          {visibleTabs.map((tab) => {
            const isActive = effectiveTab === tab.id;
            const count = tabCounts[tab.countKey];
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 px-0.5 text-[14px] transition-colors duration-150 cms-focus after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 ${
                  isActive
                    ? "font-medium text-cms-ink after:scale-x-100"
                    : "font-normal text-cms-muted hover:text-cms-ink after:scale-x-0"
                }`}
              >
                {tab.label}
                {typeof count === "number" && (
                  <span
                    className={`ml-2 font-mono text-[12px] tabular-nums ${
                      isActive ? "text-cms-accent" : "text-cms-muted"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {effectiveTab === "review" && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5 items-start">
            <ReviewQueueList
              articles={queue}
              selectedId={selectedArticle?.id ?? null}
              onSelect={setSelectedId}
              isLoading={isLoading}
            />
            <ReviewDetailPanel
              article={selectedArticle}
              refreshKey={detailRefreshKey}
              onApprove={handleApprove}
              onReturn={handleReturn}
              onEditArticle={handleOpenEditFromReview}
            />
          </div>
        )}

        {effectiveTab === "layout" && isAdminManager && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-5 items-start">
            <div className="space-y-3">
              <ApprovedPool
                articles={homepage.filteredPool}
                totalCount={homepage.publishedPool.length}
                pickedId={homepage.pickedArticle?.id ?? null}
                pinnedArticleIds={homepage.pinnedArticleIds}
                selectedSlot={homepage.selectedSlot}
                searchQuery={homepage.poolSearch}
                onSearchChange={homepage.setPoolSearch}
                onClearSlotFilter={() => homepage.setSelectedSlotKey(null)}
                onPick={handlePickPoolArticle}
              />
              <p className="px-1 text-[12px] leading-5 text-cms-muted">
                Đã ghim {homepage.stats.pinned}/{homepage.stats.total} ô · tự động{" "}
                {homepage.stats.auto} ô · trống {homepage.stats.empty} ô.
              </p>
            </div>
            <SlotMap
              sections={homepage.sections}
              selectedSlotKey={homepage.selectedSlotKey}
              justAssignedKey={homepage.justAssignedKey}
              pickedArticle={homepage.pickedArticle}
              dirtyCount={homepage.dirtyCount}
              isSaving={homepage.isSaving}
              isLoading={homepage.isLoading}
              onSlotClick={handleSlotClick}
              onUnpin={homepage.unpinSlot}
              onSave={handleSaveSlots}
              onDiscard={homepage.discardChanges}
            />
          </div>
        )}
      </div>

      {editingTarget && (
        <AdminArticleEditModal
          articleId={editingTarget.articleId}
          editRequest={editingTarget.editRequest}
          onClose={() => setEditingTarget(null)}
          onSaved={handleAdminArticleSaved}
        />
      )}
    </AdminLayout>
  );
}
