import { useState } from "react";
import StatusBadge from "../../common/StatusBadge.jsx";
import RevisionHistoryList from "../../common/RevisionHistoryList.jsx";
import { EDIT_REQUEST_STATUS_META } from "../../../constants/editorData.js";

export default function InspectorInternalTab({
  article,
  isReadOnly,
  noteInputRef,
  onAddNote,
  onCreateEditRequest,
  onRestoreRevision,
}) {
  const [noteDraft, setNoteDraft] = useState("");
  const notes = article.internalNotes ?? [];
  const editRequests = article.editRequests ?? [];
  const revisions = article.revisions ?? [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    const ok = isReadOnly ? await onCreateEditRequest(trimmed) : await onAddNote(trimmed);
    if (ok !== false) {
      setNoteDraft("");
    }
  };

  return (
    <div className="space-y-5">
      {(isReadOnly || editRequests.length > 0) && (
        <div className="pb-5 border-b border-cms-line space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium text-cms-ink">Đề nghị sửa đã gửi</h3>
            <span className="font-mono text-[12px] text-cms-muted tabular-nums">
              {editRequests.length}
            </span>
          </div>

          {editRequests.length === 0 ? (
            <p className="text-[12px] leading-relaxed text-cms-muted bg-cms-surface border border-cms-line rounded-lg p-3">
              Chưa có đề nghị sửa nào. Gửi yêu cầu ở biểu mẫu bên dưới để Ban biên tập xem xét và xử lý.
            </p>
          ) : (
            <ul className="space-y-2">
              {editRequests.map((req) => {
                const meta = EDIT_REQUEST_STATUS_META[req.status] ?? EDIT_REQUEST_STATUS_META.open;
                return (
                  <li
                    key={req.id}
                    className="rounded-lg border border-cms-line bg-cms-surface p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge variant={meta.badgeVariant}>{meta.label}</StatusBadge>
                      <time className="text-[12px] text-cms-muted tabular-nums shrink-0">
                        {req.timeLabel}
                      </time>
                    </div>
                    <p className="text-[12px] leading-relaxed text-cms-ink">{req.reason}</p>
                    {req.resolutionNote && (
                      <p className="pt-1.5 border-t border-cms-line text-[12px] leading-relaxed text-cms-ink-2">
                        <span className="font-medium text-cms-ink">
                          {req.resolvedBy || "Ban biên tập"}:
                        </span>{" "}
                        {req.resolutionNote}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {isReadOnly && (
            <form onSubmit={handleSubmit} className="space-y-2">
              <textarea
                ref={noteInputRef}
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Nhập nội dung đề nghị chỉnh sửa hoặc đính chính gửi Ban biên tập..."
                className="w-full p-2.5 rounded-lg bg-cms-surface border border-cms-line text-[13px] leading-snug text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!noteDraft.trim()}
                  className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-45 text-[12px] font-medium text-white cms-btn cms-focus"
                >
                  Gửi đề nghị sửa
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="pb-5 border-b border-cms-line space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-medium text-cms-ink">Trao đổi với Ban biên tập</h3>
          <span className="font-mono text-[12px] text-cms-muted tabular-nums">{notes.length}</span>
        </div>

        {notes.length === 0 ? (
          <p className="text-[12px] leading-relaxed text-cms-muted bg-cms-surface border border-cms-line rounded-lg p-3">
            Chưa có trao đổi nào. Ghi chú của bạn sẽ được đính kèm khi bài viết chuyển lên hàng chờ
            Ban biên tập.
          </p>
        ) : (
          <div className="divide-y divide-cms-line rounded-lg border border-cms-line bg-cms-surface px-3">
            {notes.map((note) => (
              <div key={note.id} className="py-3 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {note.isEditorial && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-cms-accent shrink-0"
                      />
                    )}
                    <span className="text-[12px] leading-4 font-medium text-cms-ink truncate">
                      {note.authorName}
                    </span>
                    <span className="text-[12px] leading-4 text-cms-muted truncate">
                      · {note.authorRole}
                    </span>
                  </div>
                  <time className="font-mono text-[12px] leading-4 text-cms-muted tabular-nums shrink-0">
                    {note.timeLabel}
                  </time>
                </div>
                <p className="text-[12px] leading-relaxed text-cms-ink-2">{note.content}</p>
              </div>
            ))}
          </div>
        )}

        {!isReadOnly && (
          <form onSubmit={handleSubmit} className="space-y-2">
            <textarea
              ref={noteInputRef}
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Nhắn ghi chú nguồn tin, mốc sự kiện hoặc lưu ý ảnh gửi Ban biên tập..."
              className="w-full p-2.5 rounded-lg bg-cms-surface border border-cms-line text-[13px] leading-snug text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!noteDraft.trim()}
                className="h-8 px-3 rounded-lg border border-cms-line hover:border-cms-line-strong bg-cms-surface hover:bg-cms-raised/70 disabled:opacity-45 text-[12px] font-medium text-cms-ink cms-btn cms-focus"
              >
                Gửi ghi chú
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-medium text-cms-ink">Lịch sử bản lưu</h3>
          <span className="font-mono text-[12px] text-cms-muted tabular-nums">
            {revisions.length}
          </span>
        </div>

        <RevisionHistoryList
          revisions={revisions}
          canRestore={!isReadOnly}
          onRestoreRevision={onRestoreRevision}
          emptyHint="Bấm Lưu nháp hoặc Ctrl+S để tạo mốc lịch sử có thể xem và khôi phục"
        />
      </div>
    </div>
  );
}
