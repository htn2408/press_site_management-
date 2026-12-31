import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getAdminHomepageSlots,
  saveAdminHomepageSlots,
} from "../services/homepageSlotService.js";

export function isArticleCompatibleWithSlot(article, slot) {
  if (!article || !slot) return false;
  if (!slot.categoryId) return true;
  return article.categoryId === slot.categoryId;
}

export default function useHomepageSlots({ enabled = true } = {}) {
  const [serverData, setServerData] = useState(null);
  const [pendingChanges, setPendingChanges] = useState({});
  const [pickedArticle, setPickedArticle] = useState(null);
  const [selectedSlotKey, setSelectedSlotKey] = useState(null);
  const [justAssignedKey, setJustAssignedKey] = useState(null);
  const [poolSearch, setPoolSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const reload = useCallback(async () => {
    if (!enabled) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setError("");
    try {
      const data = await getAdminHomepageSlots({ signal: controller.signal });
      setServerData(data);
      setPendingChanges({});
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err?.message || "Không thể tải sơ đồ trang chủ");
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      reload();
    }
    return () => abortRef.current?.abort();
  }, [enabled, reload]);

  const sections = useMemo(() => {
    const rawSections = serverData?.sections ?? [];
    return rawSections.map((section) => ({
      ...section,
      slots: section.slots.map((slot) => {
        if (!Object.prototype.hasOwnProperty.call(pendingChanges, slot.slotKey)) {
          return { ...slot, isDirty: false };
        }
        const overrideArticle = pendingChanges[slot.slotKey];
        if (overrideArticle) {
          return {
            ...slot,
            source: "pinned",
            pinnedArticle: overrideArticle,
            article: overrideArticle,
            isDirty: true,
          };
        }
        return {
          ...slot,
          source: slot.autoArticle ? "auto" : "empty",
          pinnedArticle: null,
          article: slot.autoArticle || null,
          isDirty: true,
        };
      }),
    }));
  }, [serverData, pendingChanges]);

  const publishedPool = useMemo(() => serverData?.publishedPool ?? [], [serverData]);

  const selectedSlot = useMemo(() => {
    if (!selectedSlotKey) return null;
    for (const sec of sections) {
      const found = sec.slots.find((s) => s.slotKey === selectedSlotKey);
      if (found) return { ...found, sectionName: sec.name, sectionId: sec.id };
    }
    return null;
  }, [sections, selectedSlotKey]);

  const pinnedArticleIds = useMemo(() => {
    const set = new Set();
    for (const sec of sections) {
      for (const slot of sec.slots) {
        if (slot.source === "pinned" && slot.article?.id) {
          set.add(slot.article.id);
        }
      }
    }
    return set;
  }, [sections]);

  const filteredPool = useMemo(() => {
    const keyword = poolSearch.trim().toLowerCase();
    return publishedPool.filter((art) => {
      if (selectedSlot?.categoryId && art.categoryId !== selectedSlot.categoryId) {
        return false;
      }
      if (keyword) {
        const hay = `${art.title} ${art.categoryName} ${art.authorName}`.toLowerCase();
        if (!hay.includes(keyword)) return false;
      }
      return true;
    });
  }, [publishedPool, selectedSlot, poolSearch]);

  const assignArticleToSlot = useCallback((slot, article) => {
    if (!slot || !article) return { ok: false, reason: "Thiếu thông tin bài viết hoặc ô vị trí." };
    if (!isArticleCompatibleWithSlot(article, slot)) {
      return {
        ok: false,
        reason: `Ô này yêu cầu bài thuộc đúng chuyên mục của mục, không khớp với "${article.categoryName}".`,
      };
    }

    const parentSection = sections.find((sec) =>
      sec.slots.some((s) => s.slotKey === slot.slotKey)
    );
    if (parentSection) {
      const duplicated = parentSection.slots.some(
        (s) => s.slotKey !== slot.slotKey && s.source === "pinned" && s.article?.id === article.id
      );
      if (duplicated) {
        return {
          ok: false,
          reason: `Bài viết này đã được ghim ở một ô khác trong mục "${parentSection.name}".`,
        };
      }
    }

    setPendingChanges((prev) => ({
      ...prev,
      [slot.slotKey]: article,
    }));
    setJustAssignedKey(slot.slotKey);
    setPickedArticle(null);
    setSelectedSlotKey(null);
    return { ok: true };
  }, [sections]);

  const unpinSlot = useCallback((slotKey) => {
    setPendingChanges((prev) => ({
      ...prev,
      [slotKey]: null,
    }));
    if (justAssignedKey === slotKey) {
      setJustAssignedKey(null);
    }
  }, [justAssignedKey]);

  const discardChanges = useCallback(() => {
    setPendingChanges({});
    setPickedArticle(null);
    setSelectedSlotKey(null);
    setJustAssignedKey(null);
  }, []);

  const dirtyCount = Object.keys(pendingChanges).length;

  const saveChanges = useCallback(async () => {
    const entries = Object.entries(pendingChanges);
    if (entries.length === 0) return { ok: true, saved: 0 };

    setIsSaving(true);
    setError("");
    try {
      const payload = entries.map(([slotKey, article]) => ({
        slotKey,
        articleId: article ? article.id : null,
      }));
      const fresh = await saveAdminHomepageSlots(payload);
      setServerData(fresh);
      setPendingChanges({});
      setJustAssignedKey(null);
      return { ok: true, saved: entries.length };
    } catch (err) {
      const msg = err?.message || "Không thể lưu sơ đồ trang chủ";
      setError(msg);
      return { ok: false, error: msg };
    } finally {
      setIsSaving(false);
    }
  }, [pendingChanges]);

  const stats = useMemo(() => {
    let total = 0;
    let pinned = 0;
    let auto = 0;
    let empty = 0;
    for (const sec of sections) {
      for (const s of sec.slots) {
        total += 1;
        if (s.source === "pinned") pinned += 1;
        else if (s.source === "auto") auto += 1;
        else empty += 1;
      }
    }
    return { total, pinned, auto, empty };
  }, [sections]);

  return {
    sections,
    publishedPool,
    filteredPool,
    pinnedArticleIds,
    pickedArticle,
    setPickedArticle,
    selectedSlot,
    selectedSlotKey,
    setSelectedSlotKey,
    justAssignedKey,
    poolSearch,
    setPoolSearch,
    assignArticleToSlot,
    unpinSlot,
    dirtyCount,
    discardChanges,
    saveChanges,
    isLoading,
    isSaving,
    error,
    reload,
    stats,
  };
}
