import MaterialIcon from "../../common/MaterialIcon.jsx";
import StatusBadge from "../../common/StatusBadge.jsx";
import { ARTICLE_STATUS_META } from "../../../constants/reporterData.js";

function QueueCard({ article, isSelected, onSelect }) {
  const statusMeta = ARTICLE_STATUS_META[article.status] ?? ARTICLE_STATUS_META.pending;
  const isNeedsRevision = article.status === "needs_revision";

  return (
    <button
      type="button"
      onClick={() => onSelect(article.id)}
      aria-pressed={isSelected}
      className={`w-full text-left rounded-xl border p-4 transition-[background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cms-focus border-l-2 ${
        isSelected
          ? "bg-cms-surface border-cms-line-strong border-l-cms-accent shadow-[0_1px_2px_rgba(28,25,23,0.06)]"
          : isNeedsRevision
            ? "bg-cms-surface/85 hover:bg-cms-surface border-cms-line border-l-cms-accent/55 hover:border-l-cms-accent"
            : "bg-cms-surface/70 hover:bg-cms-surface border-cms-line border-l-transparent hover:border-l-cms-line-strong"
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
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
        <time className="text-[12px] leading-4 text-cms-muted tabular-nums">
          {article.updatedAt}
        </time>
      </div>

      <h3 className="mt-2 font-source-serif text-[17px] sm:text-[18px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
        {article.title}
      </h3>

      {isNeedsRevision && article.latestEditorialNote && (
        <p className="mt-2 text-[12px] leading-5 text-cms-ink-2 border-l-2 border-cms-accent/50 pl-2.5 line-clamp-1">
          <span className="font-medium text-cms-ink">
            {article.latestEditorialNote.authorName}:
          </span>{" "}
          {article.latestEditorialNote.content}
        </p>
      )}

      <div className="mt-3 pt-3 border-t border-cms-line flex items-center justify-between gap-3 text-[12px] leading-4 text-cms-muted tabular-nums">
        <div className="flex items-center gap-3 flex-wrap">
          <span>
            Kiểm tra{" "}
            <span className="font-mono text-cms-ink-2">
              {article.checklistDone}/{article.checklistTotal}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MaterialIcon name="forum" className="text-[14px]" />
            <span>
              {article.noteCount > 0 ? (
                <>
                  <span className="font-mono text-cms-ink-2">{article.noteCount}</span> ghi chú
                </>
              ) : (
                "Chưa có phản hồi"
              )}
            </span>
          </span>
        </div>

        <span className="inline-flex items-center gap-0.5 text-[12px] text-cms-ink-2 lg:hidden">
          <span>Chi tiết</span>
          <MaterialIcon name="chevron_right" className="text-[16px]" />
        </span>
      </div>
    </button>
  );
}

export default function PendingQueueList({
  needsRevisionArticles,
  pendingArticles,
  selectedId,
  onSelect,
}) {
  const totalCount = needsRevisionArticles.length + pendingArticles.length;

  if (totalCount === 0) {
    return (
      <div className="lg:col-span-7 bg-cms-surface border border-cms-line rounded-xl p-10 text-center space-y-2 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
        <p className="text-[15px] font-medium text-cms-ink">
          Không có bài viết nào trong hàng chờ duyệt
        </p>
        <p className="text-[13px] text-cms-muted">
          Khi bạn gửi bài từ trình soạn thảo hoặc danh sách Bản nháp, tiến độ duyệt sẽ hiển thị tại
          đây
        </p>
      </div>
    );
  }

  return (
    <div className="lg:col-span-7 space-y-6">
      {needsRevisionArticles.length > 0 && (
        <section aria-labelledby="queue-needs-revision-heading" className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="queue-needs-revision-heading"
              className="inline-flex items-center gap-2 text-[14px] leading-5 font-medium text-cms-ink"
            >
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-cms-accent" />
              <span>Cần sửa lại</span>
            </h2>
            <span className="text-[12px] text-cms-accent tabular-nums">
              <span className="font-mono font-medium">{needsRevisionArticles.length}</span> bài
            </span>
          </div>

          <div className="space-y-3">
            {needsRevisionArticles.map((article) => (
              <QueueCard
                key={article.id}
                article={article}
                isSelected={article.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}

      {pendingArticles.length > 0 && (
        <section aria-labelledby="queue-pending-heading" className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="queue-pending-heading"
              className="inline-flex items-center gap-2 text-[14px] leading-5 font-medium text-cms-ink"
            >
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-cms-warning" />
              <span>Đang chờ duyệt</span>
            </h2>
            <span className="text-[12px] text-cms-muted tabular-nums">
              <span className="font-mono text-cms-ink-2">{pendingArticles.length}</span> bài
            </span>
          </div>

          <div className="space-y-3">
            {pendingArticles.map((article) => (
              <QueueCard
                key={article.id}
                article={article}
                isSelected={article.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
