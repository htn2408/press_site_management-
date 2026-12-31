import { useState } from "react";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import StatusBadge from "../../common/StatusBadge.jsx";
import { ARTICLE_STATUS_META } from "../../../constants/reporterData.js";

export default function PendingDetailPanel({
  article,
  onEdit,
  onPreview,
  onAddNote,
  isDrawer = false,
  onClose,
}) {
  const [replyText, setReplyText] = useState("");

  if (!article) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-6 text-center text-[13px] text-cms-muted">
        Chọn một bài viết ở danh sách bên trái để xem tiến độ và trao đổi biên tập
      </div>
    );
  }

  const statusMeta = ARTICLE_STATUS_META[article.status] ?? ARTICLE_STATUS_META.pending;
  const isNeedsRevision = article.status === "needs_revision";
  const allChecksPassed = article.checklistDone >= article.checklistTotal;

  const handleSubmitReply = (e) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onAddNote(article.id, trimmed);
    setReplyText("");
  };

  return (
    <div
      className={
        isDrawer
          ? "h-full flex flex-col bg-cms-surface"
          : "bg-cms-surface border border-cms-line rounded-xl shadow-[0_1px_2px_rgba(28,25,23,0.04)] overflow-hidden flex flex-col lg:max-h-[calc(100vh-104px)]"
      }
    >
      <div className="px-5 py-4 border-b border-cms-line space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge variant="category">{article.category}</StatusBadge>
            <StatusBadge variant={statusMeta.variant}>{statusMeta.label}</StatusBadge>
            {article.priority === "urgent" && (
              <>
                <span aria-hidden="true" className="text-cms-line-strong">
                  ·
                </span>
                <span className="text-[12px] leading-4 font-medium text-cms-accent">Tin nóng</span>
              </>
            )}
          </div>

          {isDrawer && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng chi tiết"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-cms-ink-2 hover:text-cms-ink hover:bg-cms-raised cms-focus shrink-0"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          )}
        </div>

        <h2 className="font-source-serif text-[19px] leading-[1.3] font-medium text-cms-ink">
          {article.title}
        </h2>

        {article.sapo && (
          <p className="text-[13px] leading-5 text-cms-ink-2 line-clamp-2">{article.sapo}</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <section aria-label="Tiến độ duyệt bài" className="space-y-2">
          <p className="text-[12px] leading-4 font-medium text-cms-ink-2">Tiến độ tòa soạn</p>

          <ol className="grid grid-cols-3 gap-2">
            <li className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cms-positive shrink-0" />
                <span className="h-px flex-1 bg-cms-line-strong" />
              </div>
              <p className="text-[12px] leading-4 font-medium text-cms-ink">1. Đã nộp</p>
            </li>

            <li className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isNeedsRevision ? "bg-cms-accent" : "bg-cms-warning"
                  }`}
                />
                <span className="h-px flex-1 bg-cms-line" />
              </div>
              <p
                className={`text-[12px] leading-4 font-medium ${
                  isNeedsRevision ? "text-cms-accent" : "text-cms-warning"
                }`}
              >
                {isNeedsRevision ? "2. Trả về sửa" : "2. Chờ duyệt"}
              </p>
            </li>

            <li className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full border border-cms-line-strong bg-cms-bg shrink-0" />
              </div>
              <p className="text-[12px] leading-4 text-cms-muted">3. Xuất bản</p>
            </li>
          </ol>

          <p className="text-[12px] leading-5 text-cms-muted">
            {article.latestEditorialNote ? (
              <>
                Phản hồi gần nhất từ{" "}
                <span className="font-medium text-cms-ink">
                  {article.latestEditorialNote.authorName}
                </span>{" "}
                ({article.latestEditorialNote.authorRole})
              </>
            ) : (
              "Đang chờ Ban biên tập tiếp nhận — chưa phân công người duyệt"
            )}
          </p>
        </section>

        <section className="rounded-lg border border-cms-line bg-cms-bg/70 px-3 py-2 flex items-center justify-between gap-2 flex-wrap text-[12px] leading-4 tabular-nums">
          <span className="text-cms-ink-2">
            <span className="font-mono text-cms-ink">{article.wordCount}</span> từ ·{" "}
            <span className="font-mono text-cms-ink">{article.readingMinutes}</span> phút đọc
          </span>
          <span className={allChecksPassed ? "text-cms-positive font-medium" : "text-cms-warning"}>
            Kiểm tra{" "}
            <span className="font-mono">
              {article.checklistDone}/{article.checklistTotal}
            </span>{" "}
            đạt
          </span>
        </section>

        <section aria-label="Trao đổi với Ban biên tập" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] leading-5 font-medium text-cms-ink">
              Trao đổi với Ban biên tập
            </h3>
            <span className="text-[12px] text-cms-muted tabular-nums">
              <span className="font-mono text-cms-ink-2">{article.internalNotes.length}</span> ghi
              chú
            </span>
          </div>

          {article.internalNotes.length === 0 ? (
            <p className="text-[13px] leading-5 text-cms-muted bg-cms-bg/50 border border-cms-line rounded-lg px-3 py-2.5">
              Chưa có trao đổi nào. Bạn có thể nhắn bổ sung nguồn tin hoặc đề xuất ảnh ngay bên dưới.
            </p>
          ) : (
            <ul className="space-y-2 max-h-[208px] overflow-y-auto pr-0.5">
              {article.internalNotes.map((note) => {
                const isClockTime = /^\d{1,2}:\d{2}$/.test(note.timeLabel);
                return (
                  <li
                    key={note.id}
                    className={
                      note.isEditorial
                        ? "rounded-r-lg border-l-2 border-l-cms-accent bg-cms-accent-soft px-3 py-2 space-y-1"
                        : "rounded-lg border border-cms-line bg-cms-bg/60 px-3 py-2 space-y-1"
                    }
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px] leading-4">
                      <span className="font-medium text-cms-ink truncate">
                        {note.authorName}{" "}
                        <span className="font-normal text-cms-muted">· {note.authorRole}</span>
                      </span>
                      <time
                        className={`text-cms-muted tabular-nums shrink-0 ${
                          isClockTime ? "font-mono" : ""
                        }`}
                      >
                        {note.timeLabel}
                      </time>
                    </div>
                    <p className="text-[13px] leading-5 text-cms-ink-2">{note.content}</p>
                  </li>
                );
              })}
            </ul>
          )}

          <form onSubmit={handleSubmitReply} className="space-y-2">
            <label htmlFor={`pending-reply-${article.id}`} className="sr-only">
              Gửi ghi chú cho Ban biên tập
            </label>
            <textarea
              id={`pending-reply-${article.id}`}
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Nhắn bổ sung nguồn tin hoặc phản hồi sửa bài"
              className="w-full rounded-lg border border-cms-line focus:border-cms-line-strong bg-cms-surface px-3 py-2 text-[13px] leading-5 text-cms-ink placeholder:text-cms-muted resize-none transition-colors cms-focus"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium disabled:opacity-45 disabled:cursor-not-allowed cms-btn cms-focus"
              >
                <MaterialIcon name="send" className="text-[15px] text-cms-muted" />
                <span>Gửi ghi chú</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <div className="px-5 py-3 border-t border-cms-line bg-cms-surface flex items-center gap-2">
        {isNeedsRevision ? (
          <>
            <button
              type="button"
              onClick={() => onEdit(article)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
            >
              <MaterialIcon name="edit" className="text-[16px]" />
              <span>Mở sửa ngay</span>
            </button>

            <button
              type="button"
              onClick={() => onPreview(article)}
              aria-label="Xem trước bài viết"
              title="Xem trước"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-muted hover:text-cms-ink cms-btn cms-focus shrink-0"
            >
              <MaterialIcon name="visibility" className="text-[18px]" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onPreview(article)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
          >
            <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
            <span>Xem bài viết</span>
          </button>
        )}
      </div>
    </div>
  );
}
