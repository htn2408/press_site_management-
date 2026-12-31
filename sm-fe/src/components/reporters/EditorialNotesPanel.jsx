export default function EditorialNotesPanel({ notes = [] }) {
  return (
    <aside className="xl:col-span-4 bg-cms-surface border border-cms-line rounded-xl p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
      <div className="flex items-center justify-between pb-3 border-b border-cms-line">
        <h2 className="text-[15px] leading-5 font-medium text-cms-ink">Ghi chú tòa soạn</h2>
        <span className="font-mono text-[12px] text-cms-muted tabular-nums">{notes.length}</span>
      </div>

      {notes.length === 0 ? (
        <p className="py-6 text-[13px] text-cms-muted">
          Chưa có ghi chú nào trong các bài viết của bạn.
        </p>
      ) : (
        <div className="divide-y divide-cms-line">
          {notes.map((note) => (
            <div key={note.id} className="py-4 last:pb-0 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {note.isEditorial && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-cms-accent shrink-0"
                    />
                  )}
                  <span className="text-[13px] font-medium text-cms-ink truncate">
                    {note.authorName}
                  </span>
                  <span className="text-[12px] text-cms-muted truncate">· {note.authorRole}</span>
                </div>
                <time className="font-mono text-[12px] text-cms-muted tabular-nums shrink-0">
                  {note.timeLabel}
                </time>
              </div>

              <p className="text-[13px] leading-[1.55] text-cms-ink-2">{note.content}</p>

              {note.articleTitle && (
                <p className="text-[12px] leading-4 text-cms-muted truncate">
                  Bài: <span className="text-cms-ink-2">{note.articleTitle}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
