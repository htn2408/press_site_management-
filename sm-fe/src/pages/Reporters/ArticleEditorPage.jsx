import { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  EditorTopBar,
  WritingCanvas,
  ArticlePreviewCanvas,
  EditorInspector,
} from "../../components/reporters/editor/index.js";
import useArticleEditor from "../../hooks/useArticleEditor.js";
import useCategories from "../../hooks/useCategories.js";
import { formatClockTime } from "../../utils/slugify.js";

export default function ArticleEditorPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "preview" ? "preview" : "edit";

  const [mode, setMode] = useState(initialMode);
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [inspectorTab, setInspectorTab] = useState("info");
  const [localNotice, setLocalNotice] = useState("");
  const noteInputRef = useRef(null);

  const { categories } = useCategories();
  const editorState = useArticleEditor(id);

  useEffect(() => {
    const prevTitle = document.title;
    const titlePrefix = editorState.article.title?.trim() || "Bài viết mới";
    document.title = `${titlePrefix} — Soạn thảo · CMS Tòa soạn`;
    return () => {
      document.title = prevTitle;
    };
  }, [editorState.article.title]);

  useEffect(() => {
    if (!localNotice) return undefined;
    const t = setTimeout(() => setLocalNotice(""), 3200);
    return () => clearTimeout(t);
  }, [localNotice]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    const nextParams = new URLSearchParams(searchParams);
    if (nextMode === "preview") {
      nextParams.set("mode", "preview");
    } else {
      nextParams.delete("mode");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleOpenCoverPicker = () => {
    setInspectorTab("info");
    setInspectorOpen(true);
  };

  const handlePrimaryAction = () => {
    if (editorState.isReadOnly) {
      setInspectorTab("internal");
      setInspectorOpen(true);
      requestAnimationFrame(() => {
        noteInputRef.current?.focus();
      });
      return;
    }
    editorState.handleSubmitForReview();
  };

  const activeToast = editorState.feedback || localNotice;

  return (
    <div className="min-h-screen bg-cms-bg text-cms-ink font-inter text-[14px] leading-5 antialiased selection:bg-cms-accent/15 selection:text-cms-ink">
      <EditorTopBar
        status={editorState.article.status}
        saveState={editorState.saveState}
        lastSavedClock={editorState.lastSavedClock}
        mode={mode}
        onModeChange={handleModeChange}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((open) => !open)}
        onManualSave={editorState.handleManualSave}
        onRetrySave={editorState.handleRetrySave}
        onPrimaryAction={handlePrimaryAction}
      />

      {activeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-cms-ink text-cms-surface text-[13px] shadow-[0_8px_24px_rgba(28,25,23,0.18)] whitespace-nowrap"
        >
          {activeToast}
        </div>
      )}

      <main
        className={`pt-14 min-h-screen ${
          inspectorOpen ? "lg:pr-[288px] xl:pr-80" : ""
        }`}
      >
        <div className="md:hidden border-b border-cms-line bg-cms-surface px-4 h-10 flex items-center justify-between gap-3">
          <div role="tablist" aria-label="Chế độ xem bài viết" className="flex items-center gap-4 h-full">
            {[
              { id: "edit", label: "Soạn thảo" },
              { id: "preview", label: "Xem trước" },
            ].map((tab) => {
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleModeChange(tab.id)}
                  className={`relative h-full inline-flex items-center text-[13px] cms-focus after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-cms-accent after:origin-left after:transition-transform after:duration-200 ${
                    isActive
                      ? "font-medium text-cms-ink after:scale-x-100"
                      : "font-normal text-cms-muted after:scale-x-0"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[12px] text-cms-muted tabular-nums">
            {editorState.metrics.totalWords} từ
          </span>
        </div>

        <div className="px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-4 cms-enter">
          {editorState.recoveryPrompt && (
            <div
              role="region"
              aria-label="Khôi phục bản lưu tạm"
              className="max-w-[760px] mx-auto rounded-xl border border-cms-line-strong bg-cms-surface px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_1px_2px_rgba(28,25,23,0.04)]"
            >
              <p className="text-[13px] text-cms-ink">
                Phát hiện bản lưu tạm lúc{" "}
                <span className="font-mono font-medium">
                  {formatClockTime(new Date(editorState.recoveryPrompt.savedAt).toISOString())}
                </span>{" "}
                chưa kịp đồng bộ lên máy chủ
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={editorState.handleApplyRecovery}
                  className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus"
                >
                  Khôi phục bản tạm
                </button>
                <button
                  type="button"
                  onClick={editorState.handleDiscardRecovery}
                  className="h-8 px-3 rounded-lg border border-cms-line text-cms-ink-2 hover:text-cms-ink text-[12px] cms-focus"
                >
                  Bỏ qua
                </button>
              </div>
            </div>
          )}

          {editorState.saveState === "conflict" && (
            <div
              role="alert"
              className="max-w-[760px] mx-auto rounded-xl border-l-2 border-l-cms-accent border border-cms-line-strong bg-cms-accent-soft px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <p className="text-[13px] font-medium text-cms-ink">
                  Xung đột phiên bản{" "}
                  {editorState.conflictInfo?.currentVersion
                    ? `(máy chủ đang ở bản #${editorState.conflictInfo.currentVersion})`
                    : ""}
                </p>
                <p className="text-[12px] text-cms-ink-2">
                  Bài viết vừa được sửa ở tab hoặc thiết bị khác. Chọn tải bản mới hoặc giữ bản của
                  bạn để ghi đè.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={editorState.handleConflictReload}
                  className="h-8 px-3 rounded-lg bg-cms-surface border border-cms-line-strong text-cms-ink text-[12px] font-medium hover:bg-cms-raised cms-btn cms-focus"
                >
                  Tải bản mới nhất
                </button>
                <button
                  type="button"
                  onClick={editorState.handleConflictOverwrite}
                  className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus"
                >
                  Giữ bản của tôi
                </button>
              </div>
            </div>
          )}

          {!editorState.isReadOnly && editorState.saveState === "error" && editorState.saveErrorMessage && (
            <div
              role="alert"
              className="max-w-[760px] mx-auto rounded-xl border-l-2 border-l-cms-accent border border-cms-line bg-cms-surface px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <p className="text-[13px] text-cms-ink">{editorState.saveErrorMessage}</p>
              <button
                type="button"
                onClick={editorState.handleRetrySave}
                className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus self-start sm:self-auto shrink-0"
              >
                Thử lưu lại
              </button>
            </div>
          )}

          {editorState.isLoading ? (
            <div className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl p-10 text-center text-[13px] text-cms-muted">
              Đang tải nội dung bài viết từ máy chủ...
            </div>
          ) : editorState.loadError ? (
            <div className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl p-8 text-center space-y-3">
              <p className="text-[14px] font-medium text-cms-ink">{editorState.loadError}</p>
              <button
                type="button"
                onClick={editorState.reloadArticle}
                className="h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
              >
                Thử tải lại
              </button>
            </div>
          ) : mode === "edit" ? (
            <WritingCanvas
              article={editorState.article}
              editorResetKey={editorState.editorResetKey}
              isReadOnly={editorState.isReadOnly}
              isPendingLocked={editorState.isPendingLocked}
              isApprovedLocked={editorState.isApprovedLocked}
              metrics={editorState.metrics}
              onChangeTitle={(v) => editorState.updateField("title", v)}
              onChangeSapo={(v) => editorState.updateField("sapo", v)}
              onChangeBody={editorState.updateBodyContent}
              onCompositionStart={editorState.handleCompositionStart}
              onCompositionEnd={editorState.handleCompositionEnd}
              onOpenCoverPicker={handleOpenCoverPicker}
              onNotify={setLocalNotice}
            />
          ) : (
            <ArticlePreviewCanvas article={editorState.article} metrics={editorState.metrics} />
          )}
        </div>
      </main>

      <EditorInspector
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        activeTab={inspectorTab}
        onTabChange={setInspectorTab}
        article={editorState.article}
        categories={categories}
        isReadOnly={editorState.isReadOnly}
        metrics={editorState.metrics}
        noteInputRef={noteInputRef}
        onUpdateField={editorState.updateField}
        onUpdateSlug={editorState.updateSlug}
        onResetSlug={editorState.resetSlugFromTitle}
        onUpdateCategory={editorState.updateCategory}
        onUpdateCoverImage={editorState.updateCoverImage}
        onUpdateAuthor={editorState.updateAuthor}
        onUpdateSeo={editorState.updateSeo}
        onAddTag={editorState.addTag}
        onRemoveTag={editorState.removeTag}
        onAddNote={editorState.handleAddNote}
        onCreateEditRequest={editorState.handleCreateEditRequest}
        onRestoreRevision={editorState.handleRestoreRevision}
      />
    </div>
  );
}
