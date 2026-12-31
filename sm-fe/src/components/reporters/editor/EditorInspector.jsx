import { useEffect } from "react";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import InspectorInfoTab from "./InspectorInfoTab.jsx";
import InspectorSeoTab from "./InspectorSeoTab.jsx";
import InspectorInternalTab from "./InspectorInternalTab.jsx";

const INSPECTOR_TABS = [
  { id: "info", label: "Thông tin" },
  { id: "seo", label: "SEO & MXH" },
  { id: "internal", label: "Nội bộ" },
];

export default function EditorInspector({
  open,
  onClose,
  activeTab,
  onTabChange,
  article,
  categories,
  isReadOnly,
  metrics,
  noteInputRef,
  onUpdateField,
  onUpdateSlug,
  onResetSlug,
  onUpdateCategory,
  onUpdateCoverImage,
  onUpdateAuthor,
  onUpdateSeo,
  onAddTag,
  onRemoveTag,
  onAddNote,
  onCreateEditRequest,
  onRestoreRevision,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && window.innerWidth < 1024) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const noteCount =
    (article.internalNotes?.length ?? 0) + (article.editRequests?.length ?? 0);

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 top-14 bg-cms-ink/25 z-30 lg:hidden"
        />
      )}

      <aside
        aria-label="Thuộc tính bài viết"
        className={`fixed top-14 right-0 bottom-0 z-40 w-80 lg:w-[288px] xl:w-80 bg-cms-sidebar border-l border-cms-line flex flex-col transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "translate-x-0 shadow-[0_8px_24px_rgba(28,25,23,0.12)] lg:shadow-none"
            : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="h-11 px-4 border-b border-cms-line bg-cms-surface flex items-center justify-between gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Nhóm thuộc tính bài viết"
            className="flex items-center gap-4 h-full"
          >
            {INSPECTOR_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(tab.id)}
                  className={`relative h-full inline-flex items-center gap-1 text-[13px] whitespace-nowrap transition-colors duration-150 cms-focus after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? "font-medium text-cms-ink after:scale-x-100"
                      : "font-normal text-cms-muted hover:text-cms-ink after:scale-x-0"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === "internal" && noteCount > 0 && (
                    <span className="font-mono text-[11px] text-cms-accent tabular-nums">
                      {noteCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cột thuộc tính"
            className="lg:hidden w-7 h-7 rounded-md flex items-center justify-center text-cms-muted hover:text-cms-ink hover:bg-cms-raised cms-focus"
          >
            <MaterialIcon name="close" className="text-[18px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "info" && (
            <InspectorInfoTab
              article={article}
              categories={categories}
              isReadOnly={isReadOnly}
              metrics={metrics}
              onUpdateField={onUpdateField}
              onUpdateCategory={onUpdateCategory}
              onUpdateCoverImage={onUpdateCoverImage}
              onUpdateAuthor={onUpdateAuthor}
            />
          )}

          {activeTab === "seo" && (
            <InspectorSeoTab
              article={article}
              isReadOnly={isReadOnly}
              onUpdateSlug={onUpdateSlug}
              onResetSlug={onResetSlug}
              onUpdateSeo={onUpdateSeo}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
            />
          )}

          {activeTab === "internal" && (
            <InspectorInternalTab
              article={article}
              isReadOnly={isReadOnly}
              noteInputRef={noteInputRef}
              onAddNote={onAddNote}
              onCreateEditRequest={onCreateEditRequest}
              onRestoreRevision={onRestoreRevision}
            />
          )}
        </div>
      </aside>
    </>
  );
}
