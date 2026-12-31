import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MaterialIcon from "../common/MaterialIcon.jsx";
import ArticleEditorialBody from "../common/ArticleEditorialBody.jsx";
import RevisionHistoryList from "../common/RevisionHistoryList.jsx";
import useAdminArticleDetail from "../../hooks/useAdminArticleDetail.js";

const CHECKLIST_LABELS = [
  "Tiêu đề bài viết",
  "Đoạn Sapo mở bài",
  "Chuyên mục bài viết",
  "Ảnh đại diện và nguồn",
];

export default function ReviewDetailPanel({
  article,
  refreshKey = 0,
  onApprove,
  onReturn,
  onEditArticle,
}) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");

  const articleId = article?.id ?? null;
  const { detail, isLoadingDetail } = useAdminArticleDetail(articleId, { refreshKey });

  useEffect(() => {
    setNote("");
    setNoteError("");
  }, [articleId]);

  if (!article) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-12 text-center">
        <MaterialIcon name="article" className="text-[32px] text-cms-muted/60" />
        <p className="mt-2 text-[13px] text-cms-muted">
          Chọn một bài ở hàng chờ để đọc và duyệt.
        </p>
      </div>
    );
  }

  const checksTotal = article.checklistTotal ?? CHECKLIST_LABELS.length;
  const checksDone = article.checklistDone ?? 0;
  const missingCount = Math.max(0, checksTotal - checksDone);
  const contentHtml = detail?.contentHtml ?? "";
  const internalNotes = detail?.internalNotes ?? [];
  const revisions = detail?.revisions ?? [];
  const openEditRequests = (detail?.editRequests ?? []).filter((r) => r.status === "open");

  const handleReturn = () => {
    if (!note.trim()) {
      setNoteError("Cần ghi rõ lý do trả lại để phóng viên sửa đúng chỗ.");
      return;
    }
    setNoteError("");
    onReturn?.(article, note.trim());
    setNote("");
  };

  const handleApprove = () => {
    setNoteError("");
    onApprove?.(article, note.trim());
    setNote("");
  };

  return (
    <div className="bg-cms-surface border border-cms-line rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-cms-line text-[13px] text-cms-muted">
        <span>
          {article.category}
          {article.subCategory ? ` › ${article.subCategory}` : ""}
        </span>
        <span className="tabular-nums truncate">
          {article.authorName} · {article.wordCount} từ · {article.readingMinutes} phút đọc
        </span>
      </div>

      <div className="px-6 sm:px-8 py-6 max-h-[640px] overflow-y-auto">
        <ArticleEditorialBody
          title={detail?.title || article.title}
          sapo={detail?.sapo ?? article.sapo}
          byline={article.authorName}
          metaText={`${article.updatedAt} · ${article.wordCount} từ · ${article.readingMinutes} phút đọc`}
          contentHtml={contentHtml}
          isLoadingContent={isLoadingDetail}
          tags={detail?.seo?.tags ?? []}
          headingTag="h2"
          showSignature
        />

        <div className="mt-6 p-4 bg-cms-bg border border-cms-line rounded-lg">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[13px] font-medium text-cms-ink">Kiểm tra trước khi duyệt</span>
            <span className="font-mono text-[12px] tabular-nums text-cms-muted">
              {checksDone}/{checksTotal}
            </span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
            {CHECKLIST_LABELS.map((label, idx) => {
              const done = idx < checksDone;
              return (
                <li key={label} className="flex items-center gap-2 text-[13px]">
                  <MaterialIcon
                    name={done ? "check_circle" : "radio_button_unchecked"}
                    className={`text-[16px] shrink-0 ${
                      done ? "text-cms-positive" : "text-cms-muted"
                    }`}
                  />
                  <span className={done ? "text-cms-ink-2" : "text-cms-ink font-medium"}>
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
          {missingCount > 0 && (
            <p className="mt-3 pt-3 border-t border-cms-line text-[13px] text-cms-warning">
              Bài còn thiếu {missingCount} mục trong checklist.
            </p>
          )}
        </div>

        {openEditRequests.length > 0 && (
          <div className="mt-4 p-4 rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-[12px] font-medium text-cms-accent">
                Bài có {openEditRequests.length} đề nghị sửa đang chờ xử lý
              </p>
              <Link
                to="/admin/edit-requests"
                className="text-[12px] font-medium text-cms-accent hover:underline"
              >
                Mở mục Đề nghị sửa →
              </Link>
            </div>
            <ul className="space-y-1 text-[13px] leading-5 text-cms-ink">
              {openEditRequests.map((req) => (
                <li key={req.id}>• {req.reason}</li>
              ))}
            </ul>
          </div>
        )}

        {internalNotes.length > 0 && (
          <div className="mt-4 p-4 bg-cms-bg border border-cms-line rounded-lg space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-cms-ink">Ghi chú nội bộ</span>
              <span className="font-mono text-[12px] tabular-nums text-cms-muted">
                {internalNotes.length}
              </span>
            </div>
            <ul className="divide-y divide-cms-line">
              {internalNotes.map((item) => (
                <li key={item.id} className="py-2 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[12px]">
                    <span className="font-medium text-cms-ink">
                      {item.authorName}{" "}
                      <span className="font-normal text-cms-muted">· {item.authorRole}</span>
                    </span>
                    <time className="font-mono text-cms-muted tabular-nums shrink-0">
                      {item.timeLabel}
                    </time>
                  </div>
                  <p className="text-[13px] leading-5 text-cms-ink-2">{item.content}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {revisions.length > 0 && (
          <div className="mt-4 p-4 bg-cms-bg border border-cms-line rounded-lg space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-cms-ink">Lịch sử bản lưu</span>
              <span className="font-mono text-[12px] tabular-nums text-cms-muted">
                {revisions.length}
              </span>
            </div>
            <RevisionHistoryList revisions={revisions} />
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-cms-line bg-cms-bg">
        <label htmlFor="review-note" className="block text-[13px] font-medium text-cms-ink mb-2">
          Ghi chú cho phóng viên
          <span className="text-cms-muted font-normal"> (bắt buộc khi trả lại)</span>
        </label>
        <input
          id="review-note"
          type="text"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (noteError) setNoteError("");
          }}
          placeholder="Vd: Bổ sung số liệu trích dẫn từ Bộ TT&TT trước 11:00"
          className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none cms-focus"
        />
        {noteError && (
          <p role="alert" className="mt-1.5 text-[12px] text-cms-accent">
            {noteError}
          </p>
        )}

        <div className="mt-3 flex items-center justify-end gap-2 flex-wrap">
          {onEditArticle && (
            <button
              type="button"
              onClick={() => onEditArticle(article)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-cms-line-strong bg-cms-surface hover:bg-cms-raised text-cms-ink text-[13px] font-medium cms-btn cms-focus mr-auto"
            >
              <MaterialIcon name="edit" className="text-[16px] text-cms-muted" />
              <span>Sửa bài</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReturn}
            className="h-9 px-3.5 rounded-lg border border-cms-line bg-cms-surface hover:bg-cms-raised text-cms-ink text-[13px] font-medium cms-focus transition-colors duration-150"
          >
            Trả lại sửa
          </button>
          <button
            type="button"
            onClick={handleApprove}
            className="h-9 px-3.5 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
          >
            Duyệt bài
          </button>
        </div>
      </div>
    </div>
  );
}
