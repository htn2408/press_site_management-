import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  AUTOSAVE_DELAY_MS,
  DETAIL_POLL_INTERVAL_MS,
  REPORTER_USER_ID,
} from "../constants/apiConfig.js";
import { createEmptyArticle } from "../constants/editorData.js";
import {
  getReporterArticleById,
  saveReporterArticle,
  submitArticleById,
  withdrawArticleById,
  addInternalNoteById,
  createEditRequestById,
  restoreArticleRevisionById,
} from "../services/articleService.js";
import { toVietnameseSlug, formatClockTime } from "../utils/slugify.js";
import {
  evaluatePreFlightChecklist,
  validateBeforeSubmit,
} from "../utils/articleValidator.js";
import {
  saveRecoveryDraft,
  readRecoveryDraft,
  clearRecoveryDraft,
  hasRecoverableChanges,
} from "../utils/draftRecovery.js";
import useBeforeUnload from "./useBeforeUnload.js";
import useSilentPolling from "./useSilentPolling.js";
import { broadcastArticlesChange } from "./useReporterArticles.js";

export default function useArticleEditor(articleId) {
  const navigate = useNavigate();

  const [article, setArticle] = useState(() => createEmptyArticle());
  const [isLoading, setIsLoading] = useState(() => Boolean(articleId));
  const [loadError, setLoadError] = useState("");
  const [slugLocked, setSlugLocked] = useState(() => Boolean(articleId));
  const [saveState, setSaveState] = useState("saved");
  const [saveErrorMessage, setSaveErrorMessage] = useState("");
  const [conflictInfo, setConflictInfo] = useState(null);
  const [recoveryPrompt, setRecoveryPrompt] = useState(null);
  const [lastSavedClock, setLastSavedClock] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editorResetKey, setEditorResetKey] = useState(0);

  const isDirtyRef = useRef(false);
  const dirtyRevisionRef = useRef(0);
  const isComposingRef = useRef(false);
  const articleRef = useRef(article);
  articleRef.current = article;

  const inFlightPromiseRef = useRef(null);
  const queuedSaveRef = useRef(null);
  const justCreatedIdRef = useRef(null);

  const isPendingLocked = article.status === "pending";
  const isApprovedLocked = article.status === "approved";
  const isPublishedLocked = article.status === "published";
  const isReadOnly = isPendingLocked || isApprovedLocked || isPublishedLocked;

  const showFeedback = useCallback((msg) => {
    setFeedback(msg);
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const t = setTimeout(() => setFeedback(""), 3200);
    return () => clearTimeout(t);
  }, [feedback]);

  const flushRecoverySync = useCallback(() => {
    const current = articleRef.current;
    if (!isDirtyRef.current && saveState !== "error" && saveState !== "conflict") return;
    if (
      current.status === "pending" ||
      current.status === "approved" ||
      current.status === "published"
    ) {
      return;
    }
    saveRecoveryDraft(REPORTER_USER_ID, current.id, current);
  }, [saveState]);

  const hasUnsavedChanges =
    saveState === "idle" || saveState === "saving" || saveState === "error" || saveState === "conflict";

  useBeforeUnload(hasUnsavedChanges, flushRecoverySync);

  useEffect(() => {
    return () => {
      if (isDirtyRef.current) {
        const current = articleRef.current;
        if (
          current.status !== "pending" &&
          current.status !== "approved" &&
          current.status !== "published"
        ) {
          saveRecoveryDraft(REPORTER_USER_ID, current.id, current);
        }
      }
    };
  }, []);

  const loadFromServer = useCallback(async (targetId, { signal, checkRecovery = true } = {}) => {
    if (!targetId) {
      const empty = createEmptyArticle();
      setArticle(empty);
      setSlugLocked(false);
      setSaveState("saved");
      setSaveErrorMessage("");
      setConflictInfo(null);
      setLastSavedClock("");
      isDirtyRef.current = false;
      setEditorResetKey((k) => k + 1);
      setIsLoading(false);

      if (checkRecovery) {
        const recovery = readRecoveryDraft(REPORTER_USER_ID, null);
        if (hasRecoverableChanges(recovery, empty)) {
          setRecoveryPrompt(recovery);
        } else {
          setRecoveryPrompt(null);
        }
      }
      return empty;
    }

    setIsLoading(true);
    setLoadError("");
    try {
      const loaded = await getReporterArticleById(targetId, { signal });
      setArticle(loaded);
      setSlugLocked(Boolean(loaded.slug));
      setSaveState("saved");
      setSaveErrorMessage("");
      setConflictInfo(null);
      setLastSavedClock(formatClockTime(loaded.updatedAt));
      isDirtyRef.current = false;
      setEditorResetKey((k) => k + 1);

      if (checkRecovery) {
        const isLockedOnServer =
          loaded.status === "pending" ||
          loaded.status === "approved" ||
          loaded.status === "published";
        if (isLockedOnServer) {
          clearRecoveryDraft(REPORTER_USER_ID, targetId);
          setRecoveryPrompt(null);
        } else {
          const recovery = readRecoveryDraft(REPORTER_USER_ID, targetId);
          if (hasRecoverableChanges(recovery, loaded)) {
            setRecoveryPrompt(recovery);
          } else {
            clearRecoveryDraft(REPORTER_USER_ID, targetId);
            setRecoveryPrompt(null);
          }
        }
      }
      return loaded;
    } catch (err) {
      if (err?.name === "AbortError") return null;
      setLoadError(err?.message || "Không thể tải bài viết từ máy chủ");
      return null;
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (articleId && justCreatedIdRef.current === articleId) {
      justCreatedIdRef.current = null;
      return undefined;
    }

    const controller = new AbortController();
    loadFromServer(articleId, { signal: controller.signal, checkRecovery: true });
    return () => controller.abort();
  }, [articleId, loadFromServer]);

  const runQueuedSave = useCallback(
    async ({ saveType = "auto", silent = false, forceOverwrite = false } = {}) => {
      if (inFlightPromiseRef.current) {
        const prevQueued = queuedSaveRef.current;
        queuedSaveRef.current = {
          saveType:
            prevQueued?.saveType === "manual" || saveType === "manual" ? "manual" : "auto",
          forceOverwrite: Boolean(prevQueued?.forceOverwrite || forceOverwrite),
        };
        return inFlightPromiseRef.current;
      }

      const executeLoop = async (initialRequest) => {
        let nextReq = initialRequest;
        let lastSavedResult = null;

        while (nextReq) {
          const snapshot = articleRef.current;
          const sentDirtyRev = dirtyRevisionRef.current;
          const hadNoId = !snapshot.id;

          setSaveState("saving");
          setSaveErrorMessage("");

          try {
            const saved = await saveReporterArticle(snapshot, {
              saveType: nextReq.saveType,
              expectedVersion: snapshot.id ? snapshot.version : null,
              forceOverwrite: nextReq.forceOverwrite,
            });
            lastSavedResult = saved;

            if (hadNoId) {
              clearRecoveryDraft(REPORTER_USER_ID, null);
            }
            clearRecoveryDraft(REPORTER_USER_ID, saved.id);

            const editedWhileSaving = dirtyRevisionRef.current !== sentDirtyRev;
            if (editedWhileSaving) {
              setArticle((prev) => ({
                ...prev,
                id: saved.id,
                version: saved.version,
                status: saved.status,
                slug: prev.slug || saved.slug,
                internalNotes: saved.internalNotes,
                revisions: saved.revisions,
                updatedAt: saved.updatedAt,
                updatedAtLabel: saved.updatedAtLabel,
              }));
              if (!queuedSaveRef.current) {
                queuedSaveRef.current = { saveType: "auto", forceOverwrite: false };
              }
            } else {
              setArticle(saved);
              setLastSavedClock(formatClockTime(saved.updatedAt));
              setSaveState("saved");
              setConflictInfo(null);
              isDirtyRef.current = false;
            }

            if (hadNoId && saved.id) {
              justCreatedIdRef.current = saved.id;
              navigate(`/reporters/editor/${saved.id}`, { replace: true });
            }

            broadcastArticlesChange();

            if (!silent && !editedWhileSaving && nextReq.saveType === "manual") {
              showFeedback("Đã lưu bản nháp vào hệ thống");
            }
          } catch (err) {
            saveRecoveryDraft(REPORTER_USER_ID, snapshot.id, snapshot);

            if (err?.status === 409) {
              setSaveState("conflict");
              setConflictInfo(err.details ?? null);
              setSaveErrorMessage(err.message);
              queuedSaveRef.current = null;
              throw err;
            }

            setSaveState("error");
            setSaveErrorMessage(err?.message || "Không thể lưu bài viết, bản nháp đang giữ tạm trên máy");
            queuedSaveRef.current = null;
            if (!silent) {
              showFeedback(err?.message || "Lưu bài thất bại — vui lòng thử lưu lại");
            }
            throw err;
          }

          nextReq = queuedSaveRef.current;
          queuedSaveRef.current = null;
        }

        return lastSavedResult;
      };

      const promise = executeLoop({ saveType, forceOverwrite }).finally(() => {
        inFlightPromiseRef.current = null;
      });
      inFlightPromiseRef.current = promise;
      return promise;
    },
    [navigate, showFeedback]
  );

  useEffect(() => {
    if (
      !isDirtyRef.current ||
      isReadOnly ||
      saveState === "saving" ||
      saveState === "error" ||
      saveState === "conflict" ||
      recoveryPrompt ||
      isComposingRef.current
    ) {
      return undefined;
    }

    const timer = setTimeout(() => {
      if (isComposingRef.current) return;
      const current = articleRef.current;
      const hasBody = String(current.contentHtml || "").replace(/<p><\/p>/g, "").trim();
      if (!current.title.trim() && !current.sapo.trim() && !hasBody) {
        setSaveState("saved");
        isDirtyRef.current = false;
        return;
      }
      runQueuedSave({ saveType: "auto", silent: true }).catch(() => {});
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [article, isReadOnly, saveState, recoveryPrompt, runQueuedSave]);

  const markDirty = useCallback((updater) => {
    isDirtyRef.current = true;
    dirtyRevisionRef.current += 1;
    setSaveState((prev) => (prev === "conflict" ? "conflict" : "idle"));
    setSaveErrorMessage("");
    setArticle((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveRecoveryDraft(REPORTER_USER_ID, next.id, next);
      return next;
    });
  }, []);

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false;
    if (isDirtyRef.current) {
      setArticle((prev) => ({ ...prev }));
    }
  }, []);

  const updateField = useCallback(
    (field, value) => {
      if (isReadOnly) return;
      markDirty((prev) => {
        const next = { ...prev, [field]: value };
        if (field === "title" && !slugLocked) {
          next.slug = toVietnameseSlug(value);
        }
        return next;
      });
    },
    [isReadOnly, markDirty, slugLocked]
  );

  const updateBodyContent = useCallback(
    ({ contentJson, contentHtml }) => {
      if (isReadOnly) return;
      markDirty((prev) => ({
        ...prev,
        contentJson: contentJson ?? prev.contentJson,
        contentHtml: contentHtml ?? prev.contentHtml,
      }));
    },
    [isReadOnly, markDirty]
  );

  const updateSlug = useCallback(
    (rawSlug) => {
      if (isReadOnly) return;
      setSlugLocked(true);
      markDirty((prev) => ({ ...prev, slug: toVietnameseSlug(rawSlug) }));
    },
    [isReadOnly, markDirty]
  );

  const resetSlugFromTitle = useCallback(() => {
    if (isReadOnly) return;
    setSlugLocked(false);
    markDirty((prev) => ({ ...prev, slug: toVietnameseSlug(prev.title) }));
  }, [isReadOnly, markDirty]);

  const updateCategory = useCallback(
    (categoryId, subCategoryId = null, categoryTree = []) => {
      if (isReadOnly) return;
      const cat = categoryTree.find((c) => c.id === categoryId);
      const sub =
        cat?.subCategories?.find((s) => s.id === subCategoryId) ?? cat?.subCategories?.[0] ?? null;

      markDirty((prev) => ({
        ...prev,
        categoryId: cat?.id ?? categoryId ?? "",
        categoryName: cat?.name ?? "",
        subCategoryId: sub?.id ?? "",
        subCategoryName: sub?.name ?? "",
      }));
    },
    [isReadOnly, markDirty]
  );

  const updateCoverImage = useCallback(
    (coverImage) => {
      if (isReadOnly) return;
      markDirty((prev) => ({ ...prev, coverImage }));
    },
    [isReadOnly, markDirty]
  );

  const updateAuthor = useCallback(
    (field, value) => {
      if (isReadOnly) return;
      markDirty((prev) => ({
        ...prev,
        author: { ...prev.author, [field]: value },
      }));
    },
    [isReadOnly, markDirty]
  );

  const updateSeo = useCallback(
    (field, value) => {
      if (isReadOnly) return;
      markDirty((prev) => ({
        ...prev,
        seo: { ...prev.seo, [field]: value },
      }));
    },
    [isReadOnly, markDirty]
  );

  const addTag = useCallback(
    (rawTag) => {
      if (isReadOnly) return;
      const tag = rawTag.trim();
      if (!tag) return;
      markDirty((prev) => {
        const existing = prev.seo?.tags ?? [];
        if (existing.some((t) => t.toLowerCase() === tag.toLowerCase())) return prev;
        return { ...prev, seo: { ...prev.seo, tags: [...existing, tag] } };
      });
    },
    [isReadOnly, markDirty]
  );

  const removeTag = useCallback(
    (tagToRemove) => {
      if (isReadOnly) return;
      markDirty((prev) => ({
        ...prev,
        seo: {
          ...prev.seo,
          tags: (prev.seo?.tags ?? []).filter((t) => t !== tagToRemove),
        },
      }));
    },
    [isReadOnly, markDirty]
  );

  const handleManualSave = useCallback(async () => {
    if (isReadOnly) return null;
    try {
      return await runQueuedSave({ saveType: "manual", silent: false });
    } catch {
      return null;
    }
  }, [isReadOnly, runQueuedSave]);

  const handleRetrySave = useCallback(async () => {
    if (isReadOnly) return null;
    try {
      return await runQueuedSave({ saveType: "manual", silent: false });
    } catch {
      return null;
    }
  }, [isReadOnly, runQueuedSave]);

  const handleConflictReload = useCallback(async () => {
    const id = articleRef.current.id;
    clearRecoveryDraft(REPORTER_USER_ID, id);
    setConflictInfo(null);
    await loadFromServer(id, { checkRecovery: false });
    showFeedback("Đã tải phiên bản mới nhất từ máy chủ");
  }, [loadFromServer, showFeedback]);

  const handleConflictOverwrite = useCallback(async () => {
    try {
      const saved = await runQueuedSave({
        saveType: "manual",
        silent: true,
        forceOverwrite: true,
      });
      if (saved) {
        showFeedback("Đã lưu bản viết của bạn và cập nhật phiên bản mới");
      }
    } catch {
    }
  }, [runQueuedSave, showFeedback]);

  const handleApplyRecovery = useCallback(() => {
    if (!recoveryPrompt?.article) return;
    const restored = recoveryPrompt.article;
    setArticle((prev) => ({
      ...restored,
      id: prev.id ?? restored.id,
      status: prev.id ? prev.status : restored.status,
      version: prev.id ? prev.version : restored.version,
      internalNotes: prev.id ? prev.internalNotes : restored.internalNotes,
      revisions: prev.id ? prev.revisions : restored.revisions,
    }));
    setEditorResetKey((k) => k + 1);
    isDirtyRef.current = true;
    dirtyRevisionRef.current += 1;
    setSaveState("idle");
    setRecoveryPrompt(null);
    showFeedback("Đã khôi phục bản lưu tạm, hệ thống sẽ tự đồng bộ lên máy chủ");
  }, [recoveryPrompt, showFeedback]);

  const handleDiscardRecovery = useCallback(() => {
    clearRecoveryDraft(REPORTER_USER_ID, articleRef.current.id);
    setRecoveryPrompt(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleManualSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleManualSave]);

  const handleSubmitForReview = useCallback(
    async (noteText = "") => {
      const current = articleRef.current;
      const errMsg = validateBeforeSubmit(current);
      if (errMsg) {
        showFeedback(errMsg);
        return false;
      }

      try {
        let readyArticle = current;
        if (!readyArticle.id || isDirtyRef.current || inFlightPromiseRef.current) {
          readyArticle = await runQueuedSave({ saveType: "manual", silent: true });
        }
        if (!readyArticle?.id) return false;

        const submitted = await submitArticleById(readyArticle.id, {
          noteText,
          expectedVersion: readyArticle.version,
        });
        setArticle(submitted);
        setSaveState("saved");
        setLastSavedClock(formatClockTime(submitted.updatedAt));
        isDirtyRef.current = false;
        clearRecoveryDraft(REPORTER_USER_ID, submitted.id);
        broadcastArticlesChange();
        showFeedback("Đã gửi bài lên hàng chờ Ban biên tập");
        return true;
      } catch (err) {
        if (err?.status === 409) {
          setSaveState("conflict");
          setConflictInfo(err.details ?? null);
          setSaveErrorMessage(err.message);
        }
        showFeedback(err?.message || "Không thể gửi bài duyệt lúc này");
        return false;
      }
    },
    [runQueuedSave, showFeedback]
  );

  const handleWithdrawToDraft = useCallback(async () => {
    const current = articleRef.current;
    if (!current.id) return false;
    try {
      const withdrawn = await withdrawArticleById(current.id, {
        expectedVersion: current.version,
      });
      setArticle(withdrawn);
      setSaveState("saved");
      setConflictInfo(null);
      setLastSavedClock(formatClockTime(withdrawn.updatedAt));
      isDirtyRef.current = false;
      broadcastArticlesChange();
      showFeedback("Đã rút bài về trạng thái Bản nháp để chỉnh sửa");
      return true;
    } catch (err) {
      showFeedback(err?.message || "Không thể rút bài về bản nháp");
      return false;
    }
  }, [showFeedback]);

  const handleAddNote = useCallback(
    async (content) => {
      const trimmed = String(content || "").trim();
      if (!trimmed) return false;

      try {
        let targetId = articleRef.current.id;
        if (!targetId) {
          const created = await runQueuedSave({ saveType: "auto", silent: true });
          targetId = created?.id;
        }
        if (!targetId) return false;

        const newNote = await addInternalNoteById(targetId, trimmed);
        setArticle((prev) => ({
          ...prev,
          internalNotes: [...(prev.internalNotes ?? []), newNote],
        }));
        broadcastArticlesChange();
        showFeedback("Đã gửi ghi chú tới Ban biên tập");
        return true;
      } catch (err) {
        showFeedback(err?.message || "Không thể gửi ghi chú");
        return false;
      }
    },
    [runQueuedSave, showFeedback]
  );

  const handleCreateEditRequest = useCallback(
    async (reason) => {
      const trimmed = String(reason || "").trim();
      const targetId = articleRef.current.id;
      if (!trimmed || !targetId) return false;

      try {
        const created = await createEditRequestById(targetId, trimmed);
        setArticle((prev) => ({
          ...prev,
          editRequests: [created, ...(prev.editRequests ?? [])],
        }));
        broadcastArticlesChange();
        showFeedback("Đã gửi đề nghị sửa tới Ban biên tập");
        return true;
      } catch (err) {
        showFeedback(err?.message || "Không thể gửi đề nghị sửa");
        return false;
      }
    },
    [showFeedback]
  );

  const handleRestoreRevision = useCallback(
    async (revision) => {
      const current = articleRef.current;
      if (isReadOnly || !current.id || !revision?.id) return;
      try {
        const restored = await restoreArticleRevisionById(current.id, revision.id, {
          expectedVersion: current.version,
        });
        setArticle(restored);
        setSaveState("saved");
        setLastSavedClock(formatClockTime(restored.updatedAt));
        isDirtyRef.current = false;
        setEditorResetKey((k) => k + 1);
        clearRecoveryDraft(REPORTER_USER_ID, restored.id);
        broadcastArticlesChange();
        showFeedback(`Đã khôi phục bản lưu #${revision.versionNo}`);
      } catch (err) {
        if (err?.status === 409) {
          setSaveState("conflict");
          setConflictInfo(err.details ?? null);
          setSaveErrorMessage(err.message);
        }
        showFeedback(err?.message || "Không thể khôi phục bản lưu");
      }
    },
    [isReadOnly, showFeedback]
  );

  const metrics = useMemo(() => evaluatePreFlightChecklist(article), [article]);

  const pollCollaborationMeta = useCallback(async () => {
    const current = articleRef.current;
    if (!current.id) return;
    try {
      const latest = await getReporterArticleById(current.id);
      if (!latest || latest.id !== articleRef.current.id) return;
      setArticle((prev) => ({
        ...prev,
        internalNotes: latest.internalNotes ?? prev.internalNotes,
        editRequests: latest.editRequests ?? prev.editRequests,
        corrections: latest.corrections ?? prev.corrections,
        revisions: latest.revisions ?? prev.revisions,
        ...(!isDirtyRef.current && prev.status !== latest.status
          ? { status: latest.status, version: latest.version }
          : {}),
      }));
    } catch {
    }
  }, []);

  useSilentPolling(pollCollaborationMeta, DETAIL_POLL_INTERVAL_MS, {
    enabled: Boolean(article.id),
  });

  return {
    article,
    isLoading,
    loadError,
    isReadOnly,
    isPendingLocked,
    isApprovedLocked,
    isPublishedLocked,
    saveState,
    saveErrorMessage,
    conflictInfo,
    recoveryPrompt,
    lastSavedClock,
    feedback,
    editorResetKey,
    metrics,
    reloadArticle: () => loadFromServer(articleId, { checkRecovery: false }),
    updateField,
    updateBodyContent,
    handleCompositionStart,
    handleCompositionEnd,
    updateSlug,
    resetSlugFromTitle,
    updateCategory,
    updateCoverImage,
    updateAuthor,
    updateSeo,
    addTag,
    removeTag,
    handleManualSave,
    handleRetrySave,
    handleConflictReload,
    handleConflictOverwrite,
    handleApplyRecovery,
    handleDiscardRecovery,
    handleSubmitForReview,
    handleWithdrawToDraft,
    handleAddNote,
    handleCreateEditRequest,
    handleRestoreRevision,
  };
}
