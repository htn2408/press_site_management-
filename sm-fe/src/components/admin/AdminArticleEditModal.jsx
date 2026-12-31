import { useCallback, useEffect, useMemo, useState } from "react";
import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import WritingCanvas from "../reporters/editor/WritingCanvas.jsx";
import { getAdminArticleById, saveAdminArticle } from "../../services/adminArticleService.js";
import { ARTICLE_PRIORITIES, EDITOR_STATUS_LABELS } from "../../constants/editorData.js";
import { evaluatePreFlightChecklist } from "../../utils/articleValidator.js";
import useCategories from "../../hooks/useCategories.js";

export default function AdminArticleEditModal({
  articleId,
  editRequest = null,
  onClose,
  onSaved,
}) {
  const { categories } = useCategories();

  const [article, setArticle] = useState(null);
  const [editorResetKey, setEditorResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [editorialNote, setEditorialNote] = useState("");
  const [correction, setCorrection] = useState("");
  const [autoResolveRequest, setAutoResolveRequest] = useState(true);

  const loadArticle = useCallback(
    async (signal) => {
      if (!articleId) return;
      setIsLoading(true);
      setLoadError("");
      setSaveError("");
      try {
        const data = await getAdminArticleById(articleId, { signal });
        if (!data) {
          setLoadError("Không tìm thấy bài viết yêu cầu.");
          return;
        }
        setArticle(data);
        setEditorResetKey((k) => k + 1);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setLoadError(err?.message || "Không thể tải bài viết để chỉnh sửa.");
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [articleId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadArticle(controller.signal);
    return () => controller.abort();
  }, [loadArticle]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSaving) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSaving, onClose]);

  const metrics = useMemo(() => evaluatePreFlightChecklist(article), [article]);
  const isPublished = article?.status === "published";
  const statusMeta = EDITOR_STATUS_LABELS[article?.status] ?? EDITOR_STATUS_LABELS.pending;
  const activeCat = categories.find((c) => c.id === article?.categoryId) ?? null;

  const updateField = useCallback((field, value) => {
    setArticle((prev) => (prev ? { ...prev, [field]: value } : prev));
  }, []);

  const updateBodyContent = useCallback(({ contentJson, contentHtml }) => {
    setArticle((prev) => (prev ? { ...prev, contentJson, contentHtml } : prev));
  }, []);

  const handleCategoryChange = (nextCategoryId) => {
    const cat = categories.find((c) => c.id === nextCategoryId);
    const firstSub = cat?.subCategories?.[0] ?? null;
    setArticle((prev) =>
      prev
        ? {
            ...prev,
            categoryId: nextCategoryId,
            categoryName: cat?.name ?? "",
            subCategoryId: firstSub?.id ?? "",
            subCategoryName: firstSub?.name ?? "",
          }
        : prev
    );
  };

  const handleSubCategoryChange = (nextSubId) => {
    const sub = activeCat?.subCategories?.find((s) => s.id === nextSubId);
    setArticle((prev) =>
      prev
        ? {
            ...prev,
            subCategoryId: nextSubId,
            subCategoryName: sub?.name ?? "",
          }
        : prev
    );
  };

  const handleSave = async () => {
    if (!article || isSaving) return;
    setSaveError("");

    if (!String(article.title || "").trim()) {
      setSaveError("Vui lòng nhập tiêu đề bài viết trước khi lưu.");
      return;
    }
    if (isPublished && !correction.trim()) {
      setSaveError(
        "Bài đã xuất bản bắt buộc phải nhập nội dung đính chính để công khai cho độc giả."
      );
      return;
    }

    setIsSaving(true);
    try {
      const updated = await saveAdminArticle(article.id, article, {
        editorialNote,
        correction,
        expectedVersion: article.version,
      });
      await onSaved?.(updated, {
        editRequest,
        shouldResolveRequest: Boolean(editRequest && editRequest.status === "open" && autoResolveRequest),
        editorialNote: editorialNote.trim(),
      });
      onClose?.();
    } catch (err) {
      setSaveError(err?.message || "Không thể lưu chỉnh sửa bài viết.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-cms-bg"
      role="dialog"
      aria-modal="true"
      aria-label="Ban biên tập chỉnh sửa bài viết"
    >
      <header className="h-14 shrink-0 bg-cms-surface border-b border-cms-line px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-8 px-2 -ml-2 rounded-lg text-cms-ink-2 hover:text-cms-ink hover:bg-cms-raised/80 text-[13px] font-medium disabled:opacity-50 cms-focus shrink-0"
          >
            <MaterialIcon name="close" className="text-[18px]" />
            <span>Đóng</span>
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-cms-line shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[13px] font-medium text-cms-ink truncate">
              Biên tập viên chỉnh sửa
            </span>
            {article && (
              <StatusBadge variant={statusMeta.badgeVariant}>{statusMeta.label}</StatusBadge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {article && (
            <span className="hidden sm:inline font-mono text-[12px] text-cms-muted tabular-nums">
              v{article.version} · {metrics.totalWords} từ
            </span>
          )}
          <button
            type="button"
            disabled={isLoading || isSaving || !article}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-60 text-white text-[13px] font-medium cms-btn cms-focus"
          >
            <MaterialIcon name="save" className="text-[16px]" />
            <span>{isSaving ? "Đang lưu..." : "Lưu chỉnh sửa"}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
          {notice && (
            <div
              role="status"
              className="max-w-[760px] mx-auto rounded-lg border border-cms-line bg-cms-surface px-4 py-2.5 text-[13px] text-cms-ink"
            >
              {notice}
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="max-w-[760px] mx-auto rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft px-4 py-3 flex items-center justify-between gap-3"
            >
              <p className="text-[13px] text-cms-ink">{saveError}</p>
              <button
                type="button"
                onClick={() => loadArticle()}
                className="h-8 px-3 rounded-lg border border-cms-line-strong bg-cms-surface text-[12px] font-medium text-cms-ink hover:bg-cms-raised shrink-0 cms-focus"
              >
                Tải lại
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl p-10 text-center text-[13px] text-cms-muted">
              Đang tải nội dung bài viết…
            </div>
          ) : loadError ? (
            <div className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl p-8 text-center space-y-3">
              <p className="text-[14px] font-medium text-cms-ink">{loadError}</p>
              <button
                type="button"
                onClick={() => loadArticle()}
                className="h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[13px] font-medium cms-btn cms-focus"
              >
                Thử tải lại
              </button>
            </div>
          ) : (
            <WritingCanvas
              article={article}
              editorResetKey={editorResetKey}
              isReadOnly={false}
              isPendingLocked={false}
              isApprovedLocked={false}
              metrics={metrics}
              onChangeTitle={(v) => updateField("title", v)}
              onChangeSapo={(v) => updateField("sapo", v)}
              onChangeBody={updateBodyContent}
              onNotify={setNotice}
            />
          )}
        </div>

        <aside className="bg-cms-sidebar border-t lg:border-t-0 lg:border-l border-cms-line overflow-y-auto p-4 sm:p-5 space-y-5">
          {editRequest && (
            <section className="rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-accent-soft p-3.5 space-y-1.5">
              <p className="text-[12px] font-medium text-cms-accent">
                Đang xử lý đề nghị sửa của {editRequest.requestedBy}
              </p>
              <p className="text-[13px] leading-5 text-cms-ink whitespace-pre-wrap">
                {editRequest.reason}
              </p>
            </section>
          )}

          <section className="space-y-3 pb-4 border-b border-cms-line">
            <div>
              <label
                htmlFor="admin-editorial-note"
                className="block text-[12px] font-medium text-cms-ink mb-1.5"
              >
                Ghi chú biên tập cho phóng viên
                <span className="text-cms-muted font-normal"> (lưu vào tab Nội bộ)</span>
              </label>
              <textarea
                id="admin-editorial-note"
                rows={3}
                value={editorialNote}
                onChange={(e) => setEditorialNote(e.target.value)}
                placeholder="Vd: Đã sửa lại tít và chuẩn hóa số liệu ở đoạn 2..."
                className="w-full p-2.5 rounded-lg bg-cms-surface border border-cms-line text-[13px] leading-snug text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none resize-none"
              />
            </div>

            {isPublished && (
              <div>
                <label
                  htmlFor="admin-correction-note"
                  className="block text-[12px] font-medium text-cms-accent mb-1.5"
                >
                  Nội dung đính chính cho độc giả (bắt buộc)
                </label>
                <textarea
                  id="admin-correction-note"
                  rows={3}
                  value={correction}
                  onChange={(e) => {
                    setCorrection(e.target.value);
                    if (saveError) setSaveError("");
                  }}
                  placeholder="Vd: Cập nhật chính xác số liệu khách du lịch từ 1,2 triệu thành 1,5 triệu..."
                  className="w-full p-2.5 rounded-lg bg-cms-surface border border-cms-accent/60 text-[13px] leading-snug text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none resize-none"
                />
                <p className="mt-1 text-[12px] text-cms-muted">
                  Bài đã xuất bản sẽ giữ nguyên đường dẫn (URL) và ngày đăng ban đầu.
                </p>
              </div>
            )}

            {editRequest && editRequest.status === "open" && (
              <label className="flex items-start gap-2 text-[12px] leading-5 text-cms-ink-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={autoResolveRequest}
                  onChange={(e) => setAutoResolveRequest(e.target.checked)}
                  className="mt-0.5 accent-cms-accent"
                />
                <span>Tự động đánh dấu đề nghị sửa này là Đã xử lý sau khi lưu</span>
              </label>
            )}
          </section>

          {article && (
            <section className="space-y-3 text-[13px]">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-cms-muted">Bút danh tác giả</span>
                <span className="font-medium text-cms-ink">
                  {article.author?.penName || "Chưa rõ"}
                </span>
              </div>

              <div>
                <label
                  htmlFor="admin-category"
                  className="block text-[12px] font-medium text-cms-ink-2 mb-1.5"
                >
                  Chuyên mục chính
                </label>
                <select
                  id="admin-category"
                  value={article.categoryId || ""}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-subcategory"
                  className="block text-[12px] font-medium text-cms-ink-2 mb-1.5"
                >
                  Tiểu mục
                </label>
                <select
                  id="admin-subcategory"
                  value={article.subCategoryId || ""}
                  onChange={(e) => handleSubCategoryChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none"
                >
                  {(activeCat?.subCategories ?? []).map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-priority"
                  className="block text-[12px] font-medium text-cms-ink-2 mb-1.5"
                >
                  Mức ưu tiên
                </label>
                <select
                  id="admin-priority"
                  value={article.priority || "normal"}
                  onChange={(e) => updateField("priority", e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none"
                >
                  {ARTICLE_PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-[12px] leading-5 text-cms-muted pt-1">
                Không tự động lưu (autosave). Mỗi lần bấm <strong>Lưu chỉnh sửa</strong> sẽ tạo
                một mốc lịch sử <em>Biên tập viên sửa</em> để phóng viên theo dõi.
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
