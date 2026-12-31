import { useState, useEffect, useCallback, useRef } from "react";
import { ARTICLES_SYNC_CHANNEL, LIST_POLL_INTERVAL_MS } from "../constants/apiConfig.js";
import useSilentPolling from "./useSilentPolling.js";
import {
  listReporterArticles,
  getSidebarCounts,
  submitArticleById,
  withdrawArticleById,
  deleteDraftArticle,
  addInternalNoteById,
} from "../services/articleService.js";

const INITIAL_COUNTS = {
  myArticles: 0,
  draft: 0,
  needsRevision: 0,
  pending: 0,
  approved: 0,
  pendingReview: 0,
  published: 0,
};

export function broadcastArticlesChange() {
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const ch = new BroadcastChannel(ARTICLES_SYNC_CHANNEL);
      ch.postMessage({ type: "changed", ts: Date.now() });
      ch.close();
    } catch {
    }
  }
}

export default function useReporterArticles() {
  const [articles, setArticles] = useState([]);
  const [sidebarCounts, setSidebarCounts] = useState(INITIAL_COUNTS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const reload = useCallback(async ({ silent = false } = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (!silent) setIsLoading(true);
    setError("");

    try {
      const [items, counts] = await Promise.all([
        listReporterArticles({ signal: controller.signal }),
        getSidebarCounts({ signal: controller.signal }),
      ]);
      setArticles(items);
      setSidebarCounts(counts);
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err?.message || "Không thể tải danh sách bài viết từ máy chủ");
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    reload();
    return () => abortRef.current?.abort();
  }, [reload]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return undefined;
    let channel;
    try {
      channel = new BroadcastChannel(ARTICLES_SYNC_CHANNEL);
      channel.onmessage = () => {
        reload({ silent: true });
      };
    } catch {
      return undefined;
    }
    return () => channel?.close();
  }, [reload]);

  useSilentPolling(() => reload({ silent: true }), LIST_POLL_INTERVAL_MS);

  const submitById = useCallback(
    async (id, options = {}) => {
      const result = await submitArticleById(id, options);
      await reload({ silent: true });
      broadcastArticlesChange();
      return result;
    },
    [reload]
  );

  const withdrawById = useCallback(
    async (id, options = {}) => {
      const result = await withdrawArticleById(id, options);
      await reload({ silent: true });
      broadcastArticlesChange();
      return result;
    },
    [reload]
  );

  const deleteDraftById = useCallback(
    async (id) => {
      const result = await deleteDraftArticle(id);
      await reload({ silent: true });
      broadcastArticlesChange();
      return result;
    },
    [reload]
  );

  const addNoteById = useCallback(
    async (id, content) => {
      const created = await addInternalNoteById(id, content);
      await reload({ silent: true });
      broadcastArticlesChange();
      return created;
    },
    [reload]
  );

  return {
    articles,
    sidebarCounts,
    isLoading,
    error,
    reload,
    submitById,
    withdrawById,
    deleteDraftById,
    addNoteById,
  };
}
