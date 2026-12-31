import { useEffect, useState } from "react";
import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import useAdminArticleDetail from "../../hooks/useAdminArticleDetail.js";
import {
  EDITOR_STATUS_LABELS,
  EDIT_REQUEST_STATUS_META,
} from "../../constants/editorData.js";

export default function EditRequestDetailPanel({
  request,
  refreshKey = 0,
  isMutating = false,
  onResolve,
  onDismiss,
  onReturnArticle,
  onEditArticle,
}) {
  const [resolutionNote, setResolutionNote] = useState("");
  const [noteError, setNoteError] = useState("");

  const requestId = request?.id ?? null;
  const articleId = request?.articleId ?? null;
  const { detail, isLoadingDetail } = useAdminArticleDetail(articleId, { refreshKey });

  useEffect(() => {
    setResolutionNote("");
    setNoteError("");
  }, [requestId]);

  if (!request) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-12 text-center">
        <MaterialIcon name="edit_note" className="text-[32px] text-cms-muted/60" />
        <p className="mt-2 text-[13px] text-cms-muted">
          Chọn một đề nghị sửa ở cột trái để xem nội dung và xử lý.
        </p>
      </div>
    );
  }

  const reqMeta = EDIT_REQUEST_STATUS_META[request.status] ?? EDIT_REQUEST_STATUS_META.open;
  const currentArticleStatus =
    detail?.status ?? request.article?.status ?? request.articleStatusAtRequest;
  const articleMeta =
    EDITOR_STATUS_LABELS[currentArticleStatus] ?? EDITOR_STATUS_LABELS.pending;
  const isOpen = request.status === "open";
  const canReturnArticle =
    isOpen && (currentArticleStatus === "pending" || currentArticleStatus === "approved");
  const corrections = detail?.corrections ?? [];

  const handleDismiss = () => {
    if (!resolutionNote.trim()) {
      setNoteError("Cần ghi rõ lý do từ chối đề nghị sửa để phóng viên nắm rõ.");
      return;
    }
    setNoteError("");
    onDismiss?.(request, resolutionNote.trim());
  };

  const handleResolve = () => {
    setNoteError("");
    onResolve?.(request, resolutionNote.trim());
  };

  const handleReturnArticle = () => {
    setNoteError("");
    onReturnArticle?.(request, resolutionNote.trim());
  };

  return (
    <div className="bg-cms-surface border border-cms-line rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-cms-line text-[13px] text-cms-muted flex-wrap">
        <div className="flex items-center gap-2">
          <StatusBadge variant={reqMeta.badgeVariant}>{reqMeta.label}</StatusBadge>
          <StatusBadge variant={articleMeta.badgeVariant}>{articleMeta.label}</StatusBadge>
        </div>
        <span className="truncate">
          {request.requestedBy} · {request.timeLabel}
        </span>
      </div>

      <div className="px-6 sm:px-7 py-6 max-h-[600px] overflow-y-auto space-y-5">
        <section className="rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft p-4 space-y-1.5">
          <p className="text-[12px] font-medium text-cms-accent">Nội dung đề nghị sửa</p>
          <p className="text-[14px] leading-6 text-cms-ink whitespace-pre-wrap">
            {request.reason}
          </p>
        </section>

        {!isOpen && (
          <section className="rounded-lg border border-cms-line bg-cms-bg p-4 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[12px] text-cms-muted">
              <span className="font-medium text-cms-ink">
                {request.resolvedBy || "Ban biên tập"} đã xử lý
              </span>
              {request.resolvedTimeLabel && <span>{request.resolvedTimeLabel}</span>}
            </div>
            <p className="text-[13px] leading-5 text-cms-ink-2">
              {request.resolutionNote || "Không có ghi chú xử lý."}
            </p>
          </section>
        )}

        <section className="space-y-2.5 pt-2 border-t border-cms-line">
          <h2 className="font-source-serif text-[24px] leading-[1.25] font-semibold text-cms-ink">
            {detail?.title || request.article?.title || "(Bài viết không còn tồn tại)"}
          </h2>

          {detail?.sapo && (
            <p className="font-source-serif text-[16px] leading-[1.6] text-cms-ink-2">
              {detail.sapo}
            </p>
          )}

          {isLoadingDetail ? (
            <p className="text-[13px] text-cms-muted">Đang tải nội dung bài viết…</p>
          ) : detail?.contentHtml ? (
            <div
              className="cms-prose pt-2"
              dangerouslySetInnerHTML={{ __html: detail.contentHtml }}
            />
          ) : (
            <p className="text-[13px] text-cms-muted">Bài chưa có nội dung thân.</p>
          )}
        </section>

        {corrections.length > 0 && (
          <section className="p-4 rounded-lg border border-cms-line bg-cms-bg space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-medium text-cms-ink">Đính chính đã công bố</h3>
              <span className="font-mono text-[12px] text-cms-muted tabular-nums">
                {corrections.length}
              </span>
            </div>
            <ul className="space-y-2">
              {corrections.map((item) => (
                <li key={item.id} className="text-[12px] leading-5 text-cms-ink-2">
                  <span className="font-medium text-cms-ink">{item.createdBy}</span>{" "}
                  <span className="text-cms-muted">({item.timeLabel}):</span> {item.content}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {isOpen && (
        <div className="px-5 py-4 border-t border-cms-line bg-cms-bg space-y-3">
          <div>
            <label
              htmlFor="edit-request-note"
              className="block text-[13px] font-medium text-cms-ink mb-2"
            >
              Ghi chú phản hồi cho phóng viên
              <span className="text-cms-muted font-normal"> (bắt buộc khi từ chối)</span>
            </label>
            <input
              id="edit-request-note"
              type="text"
              value={resolutionNote}
              onChange={(e) => {
                setResolutionNote(e.target.value);
                if (noteError) setNoteError("");
              }}
              placeholder="Vd: Đã cập nhật số liệu theo nguồn mới / Đề nghị chưa đủ căn cứ..."
              className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none cms-focus"
            />
            {noteError && (
              <p role="alert" className="mt-1.5 text-[12px] text-cms-accent">
                {noteError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 flex-wrap">
            {onEditArticle && (
              <button
                type="button"
                disabled={isMutating}
                onClick={() => onEditArticle(request)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-cms-line-strong bg-cms-surface hover:bg-cms-raised disabled:opacity-60 text-cms-ink text-[13px] font-medium cms-btn cms-focus mr-auto"
              >
                <MaterialIcon name="edit" className="text-[16px] text-cms-muted" />
                <span>Sửa bài trực tiếp</span>
              </button>
            )}

            <button
              type="button"
              disabled={isMutating}
              onClick={handleDismiss}
              className="h-9 px-3.5 rounded-lg border border-cms-line bg-cms-surface hover:bg-cms-raised disabled:opacity-60 text-cms-ink text-[13px] font-medium cms-focus transition-colors duration-150"
            >
              Từ chối
            </button>

            {canReturnArticle && (
              <button
                type="button"
                disabled={isMutating}
                onClick={handleReturnArticle}
                className="h-9 px-3.5 rounded-lg border border-cms-line-strong bg-cms-surface hover:bg-cms-raised disabled:opacity-60 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
              >
                Trả bài về phóng viên sửa
              </button>
            )}

            <button
              type="button"
              disabled={isMutating}
              onClick={handleResolve}
              className="h-9 px-3.5 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-60 text-white text-[13px] font-medium cms-btn cms-focus"
            >
              Đánh dấu đã xử lý
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
