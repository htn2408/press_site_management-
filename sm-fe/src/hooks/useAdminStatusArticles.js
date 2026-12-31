import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LIST_POLL_INTERVAL_MS } from "../constants/apiConfig.js";
import {
  listAdminArticles,
  getAdminCounts,
  publishArticleById,
} from "../services/adminArticleService.js";
import useSilentPolling from "./useSilentPolling.js";

const INITIAL_COUNTS = {
  total: 0,
  pending: 0,
  approved: 0,
  returned: 0,
  published: 0,
  pendingReview: 0,
  openEditRequests: 0,
};

export default function useAdminStatusArticles(apiStatus) {
  const [articles, setArticles] = useState([]);
  const [counts, setCounts] = useState(INITIAL_COUNTS);
  const [selectedId, setSelectedId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const abortRef = useRef(null);

  useEffect(() => {
    setSelectedId(null);
    setCategoryFilter("all");
    setSortBy("newest");
    setSearchQuery("");
    setFeedback("");
  }, [apiStatus]);

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) setIsLoading(true);
      setError("");

      try {
        const [items, nextCounts] = await Promise.all([
          listAdminArticles({
            status: apiStatus,
            categoryId: categoryFilter,
            search: searchQuery,
            sortBy,
            signal: controller.signal,
          }),
          getAdminCounts({ signal: controller.signal }),
        ]);

        if (!controller.signal.aborted) {
          setArticles(items);
          setCounts(nextCounts);
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Không thể tải danh sách bài viết từ máy chủ");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    },
    [apiStatus, categoryFilter, searchQuery, sortBy]
  );

  useEffect(() => {
    reload();
    return () => abortRef.current?.abort();
  }, [reload]);

  useSilentPolling(() => reload({ silent: true }), LIST_POLL_INTERVAL_MS);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 3400);
    return () => clearTimeout(timer);
  }, [feedback]);

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && articles.some((a) => a.id === selectedId)) {
      return selectedId;
    }
    return articles[0]?.id ?? null;
  }, [articles, selectedId]);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === effectiveSelectedId) ?? null,
    [articles, effectiveSelectedId]
  );

  const publishArticle = useCallback(
    async (article) => {
      if (!article?.id) return null;
      setIsMutating(true);
      try {
        const published = await publishArticleById(article.id, {
          expectedVersion: article.version,
        });
        await reload({ silent: true });
        setFeedback(`Đã xuất bản bài "${article.title.slice(0, 48)}${article.title.length > 48 ? "…" : ""}"`);
        return published;
      } finally {
        setIsMutating(false);
      }
    },
    [reload]
  );

  return {
    articles,
    counts,
    selectedArticle,
    selectedId: effectiveSelectedId,
    setSelectedId,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    isLoading,
    isMutating,
    error,
    feedback,
    setFeedback,
    reload,
    publishArticle,
  };
}
