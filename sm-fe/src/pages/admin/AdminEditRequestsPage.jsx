import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import StatCardsGrid from "../../components/common/StatCardsGrid.jsx";
import {
  EditRequestQueueList,
  EditRequestDetailPanel,
  AdminArticleEditModal,
} from "../../components/admin/index.js";
import { LIST_POLL_INTERVAL_MS } from "../../constants/apiConfig.js";
import { getAdminCounts } from "../../services/adminArticleService.js";
import useEditRequests from "../../hooks/useEditRequests.js";
import useSilentPolling from "../../hooks/useSilentPolling.js";
import useCurrentUser from "../../hooks/useCurrentUser.js";

const INITIAL_COUNTS = {
  total: 0,
  pending: 0,
  approved: 0,
  returned: 0,
  published: 0,
  pendingReview: 0,
  openEditRequests: 0,
};

export default function AdminEditRequestsPage() {
  const { dateLabel } = useCurrentUser("editor");
  const [searchQuery, setSearchQuery] = useState("");
  const [counts, setCounts] = useState(INITIAL_COUNTS);
  const [feedback, setFeedback] = useState("");
  const [editingTarget, setEditingTarget] = useState(null);
  const [detailRefreshKey, setDetailRefreshKey] = useState(0);

  const countsAbortRef = useRef(null);

  const loadCounts = useCallback(async () => {
    countsAbortRef.current?.abort();
    const controller = new AbortController();
    countsAbortRef.current = controller;
    try {
      const next = await getAdminCounts({ signal: controller.signal });
      if (!controller.signal.aborted) {
        setCounts(next);
      }
    } catch {
    }
  }, []);

  useEffect(() => {
    loadCounts();
    return () => countsAbortRef.current?.abort();
  }, [loadCounts]);

  useSilentPolling(loadCounts, LIST_POLL_INTERVAL_MS);

  const editRequests = useEditRequests({
    searchQuery,
    onAfterMutation: loadCounts,
  });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Đề nghị sửa — Ban biên tập";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 3400);
    return () => clearTimeout(timer);
  }, [feedback]);

  const summaryStats = useMemo(() => {
    const publishedReqs = editRequests.items.filter(
      (r) => (r.article?.status ?? r.articleStatusAtRequest) === "published"
    ).length;
    const prePublishReqs = editRequests.items.filter((r) => {
      const st = r.article?.status ?? r.articleStatusAtRequest;
      return st === "pending" || st === "approved";
    }).length;

    return [
      {
        id: "open-requests",
        label: "Đề nghị chờ xử lý",
        value: String(counts.openEditRequests ?? 0),
        comparison:
          (counts.openEditRequests ?? 0) > 0
            ? "cần Ban biên tập phản hồi"
            : "không có yêu cầu tồn đọng",
        emphasis: true,
        tone: "accent",
      },
      {
        id: "pre-publish-requests",
        label: "Bài chờ duyệt / đã duyệt",
        value: String(prePublishReqs),
        comparison: "có thể sửa thẳng hoặc trả về phóng viên",
        emphasis: false,
        tone: "muted",
      },
      {
        id: "published-requests",
        label: "Bài đã xuất bản",
        value: String(publishedReqs),
        comparison: "chỉnh sửa kèm đính chính công khai",
        emphasis: false,
        tone: "positive",
      },
    ];
  }, [counts.openEditRequests, editRequests.items]);

  const handleResolveRequest = async (req, note) => {
    try {
      await editRequests.resolve(req.id, note);
      setFeedback("Đã đánh dấu đề nghị sửa là đã xử lý");
    } catch (err) {
      setFeedback(err?.message || "Không thể xử lý đề nghị sửa");
    }
  };

  const handleDismissRequest = async (req, note) => {
    try {
      await editRequests.dismiss(req.id, note);
      setFeedback("Đã từ chối đề nghị sửa");
    } catch (err) {
      setFeedback(err?.message || "Không thể từ chối đề nghị sửa");
    }
  };

  const handleReturnFromRequest = async (req, note) => {
    try {
      await editRequests.returnArticle(req.id, note);
      setFeedback("Đã trả bài về cho phóng viên chỉnh sửa và đóng đề nghị");
    } catch (err) {
      setFeedback(err?.message || "Không thể trả bài về cho phóng viên");
    }
  };

  const handleSavedEdit = async (
    _updated,
    { editRequest, shouldResolveRequest, editorialNote }
  ) => {
    if (shouldResolveRequest && editRequest?.id) {
      try {
        await editRequests.resolve(
          editRequest.id,
          editorialNote || "Ban biên tập đã chỉnh sửa trực tiếp bài viết."
        );
      } catch (err) {
        setFeedback(
          err?.message ||
            "Đã lưu chỉnh sửa bài nhưng chưa đóng được đề nghị sửa, vui lòng đóng thủ công."
        );
        setDetailRefreshKey((k) => k + 1);
        await loadCounts();
        return;
      }
    }
    setDetailRefreshKey((k) => k + 1);
    await Promise.all([loadCounts(), editRequests.reload({ silent: true })]);
    setFeedback(
      shouldResolveRequest
        ? "Đã lưu chỉnh sửa bài và đánh dấu đề nghị sửa là đã xử lý"
        : "Đã lưu chỉnh sửa bài viết (kèm lịch sử biên tập)"
    );
  };

  return (
    <AdminLayout
      activeNavId="edit_requests"
      searchQuery={searchQuery}
      searchPlaceholder="Tìm đề nghị sửa theo tiêu đề, lý do, phóng viên"
      onSearchChange={setSearchQuery}
      sidebarCounts={counts}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 cms-enter">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
          <div className="space-y-1">
            <p className="text-[13px] leading-4 text-cms-muted">
              {dateLabel} · Tiếp nhận từ phóng viên
            </p>
            <h1 className="font-source-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] font-medium text-cms-ink">
              Đề nghị sửa bài
            </h1>
          </div>

          <div className="flex items-center gap-2 text-[13px] text-cms-muted">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                editRequests.error ? "bg-cms-accent" : "bg-cms-positive"
              }`}
            />
            <span>
              {editRequests.error
                ? "Mất kết nối máy chủ"
                : editRequests.isLoading
                  ? "Đang đồng bộ..."
                  : "Đã đồng bộ MySQL"}
            </span>
          </div>
        </section>

        {editRequests.error && (
          <div
            role="alert"
            className="rounded-xl border-l-2 border-l-cms-accent border border-cms-line bg-cms-surface px-4 py-3 flex items-center justify-between gap-3"
          >
            <p className="text-[13px] text-cms-ink">{editRequests.error}</p>
            <button
              type="button"
              onClick={() => editRequests.reload()}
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

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5 items-start">
          <EditRequestQueueList
            items={editRequests.items}
            selectedId={editRequests.selectedId}
            onSelect={editRequests.setSelectedId}
            statusFilter={editRequests.statusFilter}
            onStatusFilterChange={editRequests.setStatusFilter}
            isLoading={editRequests.isLoading}
          />

          <EditRequestDetailPanel
            request={editRequests.selectedRequest}
            refreshKey={detailRefreshKey}
            isMutating={editRequests.isMutating}
            onResolve={handleResolveRequest}
            onDismiss={handleDismissRequest}
            onReturnArticle={handleReturnFromRequest}
            onEditArticle={(req) =>
              req?.articleId && setEditingTarget({ articleId: req.articleId, editRequest: req })
            }
          />
        </div>
      </div>

      {editingTarget && (
        <AdminArticleEditModal
          articleId={editingTarget.articleId}
          editRequest={editingTarget.editRequest}
          onClose={() => setEditingTarget(null)}
          onSaved={handleSavedEdit}
        />
      )}
    </AdminLayout>
  );
}
