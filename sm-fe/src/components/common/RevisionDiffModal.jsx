import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import MaterialIcon from "./MaterialIcon.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { computeRevisionDiff } from "../../utils/articleDiff.js";
import { formatDateTime } from "../../utils/slugify.js";

const SAVE_TYPE_META = {
  manual: { label: "Lưu tay", badgeVariant: "draft" },
  auto: { label: "Tự động", badgeVariant: "draft" },
  editorial: { label: "Biên tập viên sửa", badgeVariant: "needs_revision" },
};

function DiffChunkText({ parts = [], className = "" }) {
  return (
    <div className={`whitespace-pre-wrap break-words ${className}`}>
      {parts.map((part, idx) => {
        if (part.added) {
          return (
            <ins
              key={idx}
              className="no-underline bg-emerald-100 text-emerald-950 px-0.5 rounded-sm"
            >
              {part.value}
            </ins>
          );
        }
        if (part.removed) {
          return (
            <del
              key={idx}
              className="line-through bg-red-100 text-red-900 px-0.5 rounded-sm"
            >
              {part.value}
            </del>
          );
        }
        return <span key={idx}>{part.value}</span>;
      })}
    </div>
  );
}

export default function RevisionDiffModal({
  revisions = [],
  selectedRevisionId,
  canRestore = false,
  onRestoreRevision,
  onClose,
}) {
  const selectedIndex = useMemo(
    () => revisions.findIndex((r) => r.id === selectedRevisionId),
    [revisions, selectedRevisionId]
  );
  const currentRev = selectedIndex >= 0 ? revisions[selectedIndex] : null;
  const olderRevisions = useMemo(
    () => (selectedIndex >= 0 ? revisions.slice(selectedIndex + 1) : []),
    [revisions, selectedIndex]
  );

  const nearestReporterRev = useMemo(
    () => olderRevisions.find((r) => r.saveType !== "editorial") ?? null,
    [olderRevisions]
  );

  const [activeTab, setActiveTab] = useState(() => (olderRevisions.length > 0 ? "diff" : "full"));
  const [compareId, setCompareId] = useState(() => olderRevisions[0]?.id ?? "");

  useEffect(() => {
    setCompareId(olderRevisions[0]?.id ?? "");
    setActiveTab(olderRevisions.length > 0 ? "diff" : "full");
  }, [selectedRevisionId, olderRevisions]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const compareRev = useMemo(
    () => olderRevisions.find((r) => r.id === compareId) ?? olderRevisions[0] ?? null,
    [olderRevisions, compareId]
  );

  const diffResult = useMemo(() => {
    if (!currentRev || !compareRev) return null;
    return computeRevisionDiff(compareRev, currentRev);
  }, [compareRev, currentRev]);

  if (!currentRev) return null;

  const saveMeta = SAVE_TYPE_META[currentRev.saveType] ?? SAVE_TYPE_META.manual;
  const isLatest = selectedIndex === 0;
  const showRestoreButton = canRestore && !isLatest && typeof onRestoreRevision === "function";

  const handleRestore = () => {
    onRestoreRevision?.(currentRev);
    onClose?.();
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-cms-ink/40"
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết và so sánh bản lưu bài viết"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-[880px] max-h-[88vh] bg-cms-surface border border-cms-line rounded-xl shadow-[0_16px_48px_rgba(28,25,23,0.22)] flex flex-col overflow-hidden">
        <header className="px-5 sm:px-6 py-4 border-b border-cms-line flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-source-serif text-[20px] leading-6 font-medium text-cms-ink">
                {isLatest ? "Bản mới nhất" : `Bản lưu #${currentRev.versionNo}`}
              </h2>
              <StatusBadge variant={saveMeta.badgeVariant}>{saveMeta.label}</StatusBadge>
            </div>
            <p className="text-[12px] leading-4 text-cms-muted tabular-nums">
              {currentRev.savedBy} · {formatDateTime(currentRev.createdAt) || currentRev.timeLabel}{" "}
              · <span className="font-mono">{currentRev.wordCount}</span> từ
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showRestoreButton && (
              <button
                type="button"
                onClick={handleRestore}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
              >
                <MaterialIcon name="history" className="text-[16px]" />
                <span>Khôi phục bản này</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại bản lưu"
              className="w-9 h-9 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised flex items-center justify-center text-cms-ink-2 hover:text-cms-ink cms-focus"
            >
              <MaterialIcon name="close" className="text-[18px]" />
            </button>
          </div>
        </header>

        <div className="px-5 sm:px-6 py-3 bg-cms-bg border-b border-cms-line flex items-center justify-between gap-3 flex-wrap">
          <div role="tablist" aria-label="Chế độ xem bản lưu" className="flex items-center gap-2">
            {olderRevisions.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "diff"}
                onClick={() => setActiveTab("diff")}
                className={`h-8 px-3 rounded-lg text-[12px] font-medium border transition-colors cms-focus ${
                  activeTab === "diff"
                    ? "bg-cms-ink text-cms-surface border-cms-ink"
                    : "bg-cms-surface text-cms-ink-2 border-cms-line hover:text-cms-ink"
                }`}
              >
                So sánh thay đổi
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "full"}
              onClick={() => setActiveTab("full")}
              className={`h-8 px-3 rounded-lg text-[12px] font-medium border transition-colors cms-focus ${
                activeTab === "full"
                  ? "bg-cms-ink text-cms-surface border-cms-ink"
                  : "bg-cms-surface text-cms-ink-2 border-cms-line hover:text-cms-ink"
              }`}
            >
              Toàn văn bản lưu
            </button>
          </div>

          {activeTab === "diff" && olderRevisions.length > 0 && (
            <div className="flex items-center gap-2 text-[12px]">
              <label htmlFor="revision-compare-select" className="text-cms-muted shrink-0">
                So với:
              </label>
              <select
                id="revision-compare-select"
                value={compareRev?.id ?? ""}
                onChange={(e) => setCompareId(e.target.value)}
                className="h-8 px-3 rounded-md bg-cms-surface border border-cms-line text-[12px] text-cms-ink focus:border-cms-accent focus:outline-none cms-focus"
              >
                {olderRevisions.map((rev, idx) => {
                  const tag =
                    currentRev.saveType === "editorial" && nearestReporterRev?.id === rev.id
                      ? " · Bản phóng viên gần nhất"
                      : idx === 0
                        ? " · Bản liền trước"
                        : "";
                  return (
                    <option key={rev.id} value={rev.id}>
                      #{rev.versionNo} ({rev.timeLabel} · {rev.savedBy}
                      {tag})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6">
          {activeTab === "diff" && diffResult ? (
            <div className="space-y-6">
              <div className="p-3 rounded-lg bg-cms-bg border border-cms-line flex items-center justify-between gap-3 flex-wrap text-[12px]">
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-cms-ink-2">
                    <del className="line-through bg-red-100 text-red-900 px-1.5 py-0.5 rounded-sm">
                      Đã xóa
                    </del>
                    <span className="font-mono tabular-nums text-red-800">
                      -{diffResult.removedWords} từ
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-cms-ink-2">
                    <ins className="no-underline bg-emerald-100 text-emerald-950 px-1.5 py-0.5 rounded-sm">
                      Mới thêm
                    </ins>
                    <span className="font-mono tabular-nums text-emerald-800">
                      +{diffResult.addedWords} từ
                    </span>
                  </span>
                </div>
                <span className="text-cms-muted tabular-nums">
                  #{compareRev?.versionNo} → #{currentRev.versionNo}
                </span>
              </div>

              {!diffResult.hasAnyTextChange ? (
                <div className="p-6 rounded-lg border border-cms-line bg-cms-bg text-center text-[13px] text-cms-muted">
                  Không có thay đổi ở Tiêu đề, Sapo hay Thân bài (lần lưu này chỉ cập nhật chuyên
                  mục, ảnh đại diện hoặc thông tin SEO)
                </div>
              ) : (
                <>
                  <section className="space-y-2">
                    <h3 className="text-[12px] font-medium text-cms-muted">Tiêu đề</h3>
                    <DiffChunkText
                      parts={diffResult.title.parts}
                      className="font-source-serif text-[24px] leading-[1.25] font-medium text-cms-ink"
                    />
                  </section>

                  {(diffResult.sapo.parts.length > 0 || currentRev.sapo || compareRev?.sapo) && (
                    <section className="space-y-2 pt-4 border-t border-cms-line">
                      <h3 className="text-[12px] font-medium text-cms-muted">Sapo mở bài</h3>
                      <DiffChunkText
                        parts={diffResult.sapo.parts}
                        className="font-inter text-[16px] leading-[1.6] font-medium text-cms-ink-2"
                      />
                    </section>
                  )}

                  <section className="space-y-2 pt-4 border-t border-cms-line">
                    <h3 className="text-[12px] font-medium text-cms-muted">Nội dung thân bài</h3>
                    <DiffChunkText
                      parts={diffResult.body.parts}
                      className="font-source-serif text-[17px] leading-[1.75] text-cms-ink"
                    />
                  </section>
                </>
              )}
            </div>
          ) : (
            <article className="space-y-4">
              <h2 className="font-source-serif text-[26px] sm:text-[30px] leading-[1.2] font-medium text-cms-ink">
                {currentRev.title || "(Chưa có tiêu đề)"}
              </h2>

              {currentRev.sapo && (
                <p className="font-inter text-[17px] leading-[1.6] font-medium text-cms-ink-2">
                  {currentRev.sapo}
                </p>
              )}

              <div className="pt-4 border-t border-cms-line">
                {currentRev.contentHtml ? (
                  <div
                    className="cms-prose"
                    dangerouslySetInnerHTML={{ __html: currentRev.contentHtml }}
                  />
                ) : (
                  <p className="text-[14px] text-cms-muted">Bản lưu này chưa có nội dung thân bài</p>
                )}
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return modalContent;
  return createPortal(modalContent, document.body);
}
