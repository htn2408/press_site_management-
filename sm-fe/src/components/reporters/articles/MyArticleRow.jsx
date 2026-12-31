import { useState } from "react";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import StatusBadge from "../../common/StatusBadge.jsx";
import { ARTICLE_STATUS_META } from "../../../constants/reporterData.js";

export default function MyArticleRow({
  article,
  onEdit,
  onPreview,
  onSubmitDraft,
  onDeleteDraft,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const statusMeta = ARTICLE_STATUS_META[article.status] ?? ARTICLE_STATUS_META.draft;
  const isNeedsRevision = article.status === "needs_revision";
  const isDraft = article.status === "draft";
  const isPending = article.status === "pending";
  const isApproved = article.status === "approved";
  const isPublished = article.status === "published";

  return (
    <article
      className={`px-4 sm:px-5 py-4 border-l-2 transition-[background-color,border-color] duration-150 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-cms-raised/45 ${
        isNeedsRevision
          ? "border-l-cms-accent bg-cms-accent/[0.04]"
          : "border-l-transparent hover:border-l-cms-accent"
      }`}
    >
      <div className="flex items-start gap-4 min-w-0 flex-1">
        <div
          className={`w-16 sm:w-20 aspect-[3/2] rounded-md overflow-hidden shrink-0 mt-0.5 flex items-center justify-center ${
            article.coverImageUrl
              ? "border border-cms-line bg-cms-bg"
              : "border border-dashed border-cms-line-strong/80 bg-cms-bg/70"
          }`}
          title={article.coverImageUrl ? undefined : "Chưa có ảnh đại diện"}
          aria-label={article.coverImageUrl ? undefined : "Chưa có ảnh đại diện"}
        >
          {article.coverImageUrl ? (
            <img
              src={article.coverImageUrl}
              alt={article.title}
              className="w-full h-full object-cover block"
            />
          ) : (
            <MaterialIcon name="image" className="text-[18px] text-cms-muted/70" />
          )}
        </div>

        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge variant="category">{article.category}</StatusBadge>
            <StatusBadge variant={statusMeta.variant}>{statusMeta.label}</StatusBadge>
            {article.priority === "urgent" && !isPublished && (
              <>
                <span aria-hidden="true" className="text-cms-line-strong">
                  ·
                </span>
                <span className="text-[12px] leading-4 font-medium text-cms-accent">Tin nóng</span>
              </>
            )}
            <span aria-hidden="true" className="text-cms-line-strong">
              ·
            </span>
            <time className="text-[12px] leading-4 text-cms-muted tabular-nums">
              {article.updatedAt}
            </time>
          </div>

          <h3 className="font-source-serif text-[17px] sm:text-[18px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
            <button
              type="button"
              onClick={() =>
                isPublished || isPending || isApproved ? onPreview(article) : onEdit(article)
              }
              className="text-left hover:text-cms-accent transition-colors duration-150 cms-focus rounded"
            >
              {article.title}
            </button>
          </h3>

          {isNeedsRevision && article.latestEditorialNote && (
            <p className="text-[12px] leading-5 text-cms-ink-2 border-l-2 border-cms-accent/50 pl-2.5 line-clamp-1">
              <span className="font-medium text-cms-ink">
                Góp ý ({article.latestEditorialNote.authorName}):
              </span>{" "}
              {article.latestEditorialNote.content}
            </p>
          )}

          <div className="flex items-center gap-3 text-[12px] leading-4 text-cms-muted tabular-nums">
            {isPublished ? (
              <span>
                <span className="font-mono text-cms-ink-2">
                  {article.viewCount.toLocaleString("vi-VN")}
                </span>{" "}
                lượt đọc
              </span>
            ) : (
              <>
                <span>
                  <span className="font-mono text-cms-ink-2">{article.wordCount}</span> từ ·{" "}
                  <span className="font-mono text-cms-ink-2">{article.readingMinutes}</span> phút
                  đọc
                </span>
                <span>
                  Kiểm tra{" "}
                  <span className="font-mono text-cms-ink-2">
                    {article.checklistDone}/{article.checklistTotal}
                  </span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0 pl-20 sm:pl-24 lg:pl-0">
        {confirmDelete ? (
          <div className="inline-flex items-center gap-2 bg-cms-surface border border-cms-line-strong rounded-lg px-2.5 py-1 text-[12px]">
            <span className="text-cms-ink-2">Xóa bản nháp này?</span>
            <button
              type="button"
              onClick={() => {
                onDeleteDraft(article.id);
                setConfirmDelete(false);
              }}
              className="h-7 px-2.5 rounded-md bg-cms-accent hover:bg-cms-accent-hover text-white font-medium cms-btn cms-focus"
            >
              Xóa
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="h-7 px-2 rounded-md border border-cms-line text-cms-ink-2 hover:text-cms-ink cms-focus"
            >
              Hủy
            </button>
          </div>
        ) : (
          <>
            {isNeedsRevision && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(article)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
                >
                  <MaterialIcon name="edit" className="text-[16px]" />
                  <span>Mở sửa ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreview(article)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink-2 hover:text-cms-ink text-[13px] cms-btn cms-focus"
                >
                  <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
                  <span>Xem trước</span>
                </button>
              </>
            )}

            {isDraft && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(article)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
                >
                  <MaterialIcon name="edit" className="text-[16px] text-cms-muted" />
                  <span>Chỉnh sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSubmitDraft(article)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink-2 hover:text-cms-ink text-[13px] cms-btn cms-focus"
                >
                  <MaterialIcon name="send" className="text-[16px] text-cms-muted" />
                  <span>Gửi duyệt</span>
                </button>
                <button
                  type="button"
                  aria-label="Xóa bản nháp"
                  title="Xóa bản nháp"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-cms-line hover:border-cms-accent/40 bg-cms-surface hover:bg-cms-accent-soft text-cms-muted hover:text-cms-accent cms-btn cms-focus"
                >
                  <MaterialIcon name="delete" className="text-[16px]" />
                </button>
              </>
            )}

            {isPending && (
              <button
                type="button"
                onClick={() => onPreview(article)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
              >
                <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
                <span>Xem bài</span>
              </button>
            )}

            {isApproved && (
              <button
                type="button"
                onClick={() => onPreview(article)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
              >
                <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
                <span>Xem bài</span>
              </button>
            )}

            {isPublished && (
              <button
                type="button"
                onClick={() => onPreview(article)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 text-cms-ink text-[13px] font-medium cms-btn cms-focus"
              >
                <MaterialIcon name="visibility" className="text-[16px] text-cms-muted" />
                <span>Xem bài</span>
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
