import { useState } from "react";
import RevisionDiffModal from "./RevisionDiffModal.jsx";

const SAVE_TYPE_LABELS = {
  manual: "Lưu tay",
  auto: "Tự động",
  editorial: "Biên tập viên sửa",
};

function getSaveTypeLabel(saveType) {
  return SAVE_TYPE_LABELS[saveType] ?? "Tự động";
}

export default function RevisionHistoryList({
  revisions = [],
  canRestore = false,
  onRestoreRevision,
  emptyHint = "Chưa có mốc bản lưu nào",
  surfaceClass = "bg-cms-surface",
}) {
  const [viewingRevisionId, setViewingRevisionId] = useState(null);

  return (
    <>
      {revisions.length === 0 ? (
        <p className="text-[12px] text-cms-muted">{emptyHint}</p>
      ) : (
        <ul className={`divide-y divide-cms-line rounded-lg border border-cms-line ${surfaceClass} px-3`}>
          {revisions.map((rev, idx) => {
            const isEditorial = rev.saveType === "editorial";
            const hasPredecessor = idx < revisions.length - 1;

            return (
              <li key={rev.id} className="py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-cms-ink flex items-center gap-1.5 flex-wrap">
                    {isEditorial && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-cms-accent shrink-0"
                      />
                    )}
                    <span className="font-mono tabular-nums">{rev.timeLabel}</span>
                    <span>·</span>
                    <span>{idx === 0 ? "Bản mới nhất" : `Bản lưu #${rev.versionNo}`}</span>
                  </p>
                  <p className="text-[12px] leading-4 text-cms-muted font-mono tabular-nums mt-1 truncate">
                    {rev.savedBy} · {rev.wordCount} từ · {getSaveTypeLabel(rev.saveType)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewingRevisionId(rev.id)}
                    className="h-7 px-2.5 rounded border border-cms-line hover:border-cms-line-strong text-[12px] leading-4 font-medium text-cms-ink-2 hover:text-cms-ink bg-cms-bg hover:bg-cms-raised cms-focus transition-colors"
                  >
                    {hasPredecessor ? "So sánh" : "Xem"}
                  </button>

                  {idx > 0 && canRestore && typeof onRestoreRevision === "function" && (
                    <button
                      type="button"
                      onClick={() => onRestoreRevision(rev)}
                      className="h-7 px-2.5 rounded border border-cms-line hover:border-cms-line-strong text-[12px] leading-4 font-medium text-cms-ink-2 hover:text-cms-ink bg-cms-bg hover:bg-cms-raised cms-focus transition-colors"
                    >
                      Khôi phục
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {viewingRevisionId && (
        <RevisionDiffModal
          revisions={revisions}
          selectedRevisionId={viewingRevisionId}
          canRestore={canRestore}
          onRestoreRevision={onRestoreRevision}
          onClose={() => setViewingRevisionId(null)}
        />
      )}
    </>
  );
}
