import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import ArticleEditorialBody from "../common/ArticleEditorialBody.jsx";
import RevisionHistoryList from "../common/RevisionHistoryList.jsx";
import useAdminArticleDetail from "../../hooks/useAdminArticleDetail.js";
import { formatDateTime } from "../../utils/slugify.js";

export default function AdminArticleInspectorPanel({
  viewKey,
  meta,
  article,
  refreshKey = 0,
  isMutating = false,
  canPublish = false,
  onEditArticle,
  onPublishArticle,
}) {
  const [confirmPublish, setConfirmPublish] = useState(false);

  const articleId = article?.id ?? null;
  const { detail, isLoadingDetail } = useAdminArticleDetail(articleId, { refreshKey });

  useEffect(() => {
    setConfirmPublish(false);
  }, [articleId, viewKey]);

  if (!article) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-12 text-center space-y-2">
        <MaterialIcon name="article" className="text-[24px] text-cms-muted/70" />
        <p className="text-[14px] font-medium text-cms-ink">Chưa chọn bài viết</p>
        <p className="text-[13px] text-cms-muted max-w-md mx-auto">
          Chọn một bài ở cột bên trái để đọc nội dung và thao tác
        </p>
      </div>
    );
  }

  const isApproved = viewKey === "approved";
  const isReturned = viewKey === "returned";
  const isPublished = viewKey === "published";

  const contentHtml = detail?.contentHtml ?? "";
  const internalNotes = detail?.internalNotes ?? [];
  const revisions = detail?.revisions ?? [];
  const corrections = detail?.corrections ?? [];
  const openEditRequests = (detail?.editRequests ?? []).filter((r) => r.status === "open");
  const latestEditorialNote =
    [...internalNotes].reverse().find((n) => n.isEditorial) ?? article.latestEditorialNote ?? null;

  const publishedAtFormatted = detail?.publishedAt ? formatDateTime(detail.publishedAt) : "";

  const handleConfirmPublish = async () => {
    await onPublishArticle?.(detail ?? article);
    setConfirmPublish(false);
  };

  return (
    <div className="bg-cms-surface border border-cms-line rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
      <div className="flex items-center justify-between gap-3 px-6 py-3 border-b border-cms-line text-[13px] text-cms-muted flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge variant={meta.badgeVariant}>{meta.badgeLabel}</StatusBadge>
          <span>
            {article.category}
            {article.subCategory ? ` › ${article.subCategory}` : ""}
          </span>
          {article.priority === "urgent" && !isPublished && (
            <span className="text-[12px] font-medium text-cms-accent">· Tin nóng</span>
          )}
        </div>
        <span className="tabular-nums truncate">
          {article.authorName} · {article.wordCount} từ · {article.readingMinutes} phút đọc
          {detail?.version ? ` · v${detail.version}` : ""}
        </span>
      </div>

      {isPublished && (
        <div className="px-6 py-3 bg-cms-bg border-b border-cms-line flex items-center justify-between gap-3 flex-wrap text-[12px]">
          <div className="flex items-center gap-4 flex-wrap text-cms-ink-2">
            <span>
              Xuất bản:{" "}
              <strong className="font-medium text-cms-ink">
                {publishedAtFormatted || article.updatedAt}
              </strong>
            </span>
            {detail?.slug && (
              <span className="font-mono text-cms-muted truncate max-w-[280px]">
                /{detail.slug}
              </span>
            )}
          </div>
          <span className="text-cms-ink-2 tabular-nums">
            <span className="font-mono font-medium text-cms-ink">
              {(detail?.viewCount ?? article.viewCount ?? 0).toLocaleString("vi-VN")}
            </span>{" "}
            lượt đọc ·{" "}
            <span className="font-mono font-medium text-cms-ink">{corrections.length}</span> đính
            chính
          </span>
        </div>
      )}

      <div className="px-6 sm:px-8 py-6 max-h-[620px] overflow-y-auto space-y-5">
        {isReturned && latestEditorialNote && (
          <section className="rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft p-4 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="font-medium text-cms-accent">
                Lý do trả lại · {latestEditorialNote.authorName}
              </span>
              <time className="font-mono text-cms-muted tabular-nums">
                {latestEditorialNote.timeLabel}
              </time>
            </div>
            <p className="text-[13px] leading-6 text-cms-ink whitespace-pre-wrap">
              {latestEditorialNote.content}
            </p>
          </section>
        )}

        {openEditRequests.length > 0 && (
          <section className="rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-[12px] font-medium text-cms-accent">
                Phóng viên đang có {openEditRequests.length} đề nghị sửa chờ xử lý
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
          </section>
        )}

        <article>
          <ArticleEditorialBody
            title={detail?.title || article.title}
            sapo={detail?.sapo ?? article.sapo}
            byline={article.authorName}
            metaText={`${publishedAtFormatted || article.updatedAt} · ${article.readingMinutes} phút đọc`}
            contentHtml={contentHtml}
            isLoadingContent={isLoadingDetail}
            tags={detail?.seo?.tags ?? []}
            headingTag="h2"
            showSignature
          />
        </article>

        {isPublished && (
          <section className="p-4 rounded-lg border border-cms-line bg-cms-bg space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium text-cms-ink">Đính chính đã công bố</h3>
              <span className="font-mono text-[12px] text-cms-muted tabular-nums">
                {corrections.length}
              </span>
            </div>
            {corrections.length === 0 ? (
              <p className="text-[12px] text-cms-muted">
                Chưa có đính chính nào kể từ khi xuất bản
              </p>
            ) : (
              <ul className="divide-y divide-cms-line">
                {corrections.map((item) => (
                  <li key={item.id} className="py-2 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-[12px]">
                      <span className="font-medium text-cms-ink">
                        {item.createdBy}{" "}
                        <span className="font-mono font-normal text-cms-muted">
                          · v{item.articleVersion}
                        </span>
                      </span>
                      <time className="font-mono text-cms-muted tabular-nums shrink-0">
                        {item.timeLabel}
                      </time>
                    </div>
                    <p className="text-[13px] leading-5 text-cms-ink-2">{item.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {internalNotes.length > 0 && (
          <section className="p-4 rounded-lg border border-cms-line bg-cms-bg space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium text-cms-ink">Trao đổi nội bộ</h3>
              <span className="font-mono text-[12px] text-cms-muted tabular-nums">
                {internalNotes.length}
              </span>
            </div>
            <ul className="divide-y divide-cms-line">
              {internalNotes.map((note) => (
                <li key={note.id} className="py-2 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[12px]">
                    <span className="font-medium text-cms-ink">
                      {note.authorName}{" "}
                      <span className="font-normal text-cms-muted">· {note.authorRole}</span>
                    </span>
                    <time className="font-mono text-cms-muted tabular-nums shrink-0">
                      {note.timeLabel}
                    </time>
                  </div>
                  <p className="text-[13px] leading-5 text-cms-ink-2">{note.content}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {revisions.length > 0 && (
          <section className="p-4 rounded-lg border border-cms-line bg-cms-bg space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium text-cms-ink">Lịch sử bản lưu</h3>
              <span className="font-mono text-[12px] text-cms-muted tabular-nums">
                {revisions.length}
              </span>
            </div>
            <RevisionHistoryList revisions={revisions} />
          </section>
        )}
      </div>

      <div className="px-6 py-4 border-t border-cms-line bg-cms-bg flex items-center justify-between gap-3 flex-wrap">
        {isApproved && canPublish && confirmPublish ? (
          <div className="w-full flex items-center justify-between gap-3 flex-wrap">
            <p className="text-[13px] text-cms-ink">
              Xác nhận xuất bản bài này lên trang báo ngay bây giờ?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setConfirmPublish(false)}
                className="h-9 px-4 rounded-lg border border-cms-line bg-cms-surface hover:bg-cms-raised text-cms-ink text-[13px] font-medium cms-focus"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={handleConfirmPublish}
                className="h-9 px-4 rounded-lg bg-cms-positive hover:opacity-90 disabled:opacity-60 text-white text-[13px] font-medium cms-btn cms-focus"
              >
                {isMutating ? "Đang xuất bản…" : "Xác nhận xuất bản"}
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[12px] text-cms-muted">
              {isApproved &&
                (canPublish
                  ? "Có thể chỉnh sửa lần cuối hoặc xuất bản ngay"
                  : "Bài đã được duyệt — chờ Trưởng ban biên tập xuất bản lên trang")}
              {isReturned && "Đang chờ phóng viên chỉnh sửa và gửi duyệt lại"}
              {isPublished && "Chỉnh sửa bài đã xuất bản bắt buộc kèm nội dung đính chính"}
            </p>

            <div className="flex items-center gap-2 shrink-0">
              {isApproved && (
                <>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onEditArticle?.(detail ?? article)}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-cms-line-strong bg-cms-surface hover:bg-cms-raised text-cms-ink text-[13px] font-medium cms-btn cms-focus"
                  >
                    <MaterialIcon name="edit" className="text-[16px] text-cms-muted" />
                    <span>Sửa bài trực tiếp</span>
                  </button>
                  {canPublish && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => setConfirmPublish(true)}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-60 text-white text-[13px] font-medium cms-btn cms-focus"
                    >
                      <MaterialIcon name="public" className="text-[16px]" />
                      <span>Xuất bản lên trang</span>
                    </button>
                  )}
                </>
              )}

              {isReturned && (
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => onEditArticle?.(detail ?? article)}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
                >
                  <MaterialIcon name="edit" className="text-[16px]" />
                  <span>Sửa bài trực tiếp</span>
                </button>
              )}

              {isPublished && (
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => onEditArticle?.(detail ?? article)}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
                >
                  <MaterialIcon name="edit_note" className="text-[16px]" />
                  <span>Sửa &amp; đính chính</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
