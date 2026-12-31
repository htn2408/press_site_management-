import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ADMIN_POLL_INTERVAL_MS,
  ADMIN_RECONCILE_EVERY,
} from "../constants/apiConfig.js";
import {
  listAdminArticles,
  getAdminCounts,
  approveArticleById,
  rejectArticleById,
  publishArticleById,
} from "../services/adminArticleService.js";

const INITIAL_COUNTS = {
  total: 0,
  pending: 0,
  approved: 0,
  returned: 0,
  published: 0,
  pendingReview: 0,
  openEditRequests: 0,
};

export default function useReviewQueue() {
  const [queue, setQueue] = useState([]);
  const [approvedPool, setApprovedPool] = useState([]);
  const [counts, setCounts] = useState(INITIAL_COUNTS);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const abortRef = useRef(null);
  const pollCountRef = useRef(0);
  const sinceRef = useRef(null);

  const run = useCallback(async (fn) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      return await fn(controller.signal);
    } catch (err) {
      if (err?.name === "AbortError") return undefined;
      throw err;
    }
  }, []);

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      return run(async (signal) => {
        if (!silent) setIsLoading(true);
        setError("");
        try {
          const [pendingItems, approvedItems, nextCounts] = await Promise.all([
            listAdminArticles({ status: "pending", signal }),
            listAdminArticles({ status: "approved", signal }),
            getAdminCounts({ signal }),
          ]);
          setQueue(pendingItems);
          setApprovedPool(approvedItems);
          setCounts(nextCounts);

          const all = [...pendingItems, ...approvedItems];
          const newest = all
            .map((a) => a.updatedAtIso)
            .filter(Boolean)
            .sort()
            .pop();
          sinceRef.current = newest ?? new Date().toISOString();
          pollCountRef.current = 0;
        } catch (err) {
          if (err?.name === "AbortError") return undefined;
          setError(err?.message || "Không thể tải hàng chờ duyệt từ máy chủ");
        } finally {
          if (!signal.aborted) setIsLoading(false);
        }
        return undefined;
      });
    },
    [run]
  );

  const pollOnce = useCallback(async () => {
    if (!sinceRef.current) {
      return reload({ silent: true });
    }

    pollCountRef.current += 1;
    if (pollCountRef.current >= ADMIN_RECONCILE_EVERY) {
      return reload({ silent: true });
    }

    return run(async (signal) => {
      try {
        const since = sinceRef.current;

        const [incoming, changed, nextCounts] = await Promise.all([
          listAdminArticles({ status: "pending", since, signal }),
          listAdminArticles({ since, signal }),
          getAdminCounts({ signal }),
        ]);
        setCounts(nextCounts);

        const incomingIds = new Set(incoming.map((a) => a.id));
        const leftQueueIds = new Set(
          changed.filter((a) => a.status !== "pending").map((a) => a.id)
        );

        setQueue((prev) => {
          const byId = new Map(prev.map((a) => [a.id, a]));
          for (const id of leftQueueIds) byId.delete(id);
          for (const item of incoming) byId.set(item.id, item);
          return [...byId.values()].sort((a, b) =>
            (b.updatedAtIso || "").localeCompare(a.updatedAtIso || "")
          );
        });

        const newlyApproved = changed.filter(
          (a) => a.status === "approved" && !incomingIds.has(a.id)
        );
        if (newlyApproved.length > 0) {
          setApprovedPool((prev) => {
            const byId = new Map(prev.map((a) => [a.id, a]));
            for (const item of newlyApproved) byId.set(item.id, item);
            return [...byId.values()];
          });
        }

        const all = [...incoming, ...changed];
        const newest = all
          .map((a) => a.updatedAtIso)
          .filter(Boolean)
          .sort()
          .pop();
        if (newest && newest > since) sinceRef.current = newest;
      } catch (err) {
        if (err?.name === "AbortError") return undefined;
        setError(err?.message || "Không thể đồng bộ hàng chờ duyệt");
      }
      return undefined;
    });
  }, [run, reload]);

  useEffect(() => {
    reload();
    return () => abortRef.current?.abort();
  }, [reload]);

  useEffect(() => {
    let timer = null;
    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        pollOnce();
      }, ADMIN_POLL_INTERVAL_MS);
    };
    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        pollOnce();
        start();
      }
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pollOnce]);

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return queue;
    return queue.filter((a) =>
      `${a.title} ${a.category} ${a.authorName}`.toLowerCase().includes(q)
    );
  }, [queue, searchQuery]);

  const selectedArticle = useMemo(
    () => filteredQueue.find((a) => a.id === selectedId) ?? filteredQueue[0] ?? null,
    [filteredQueue, selectedId]
  );

  const approve = useCallback(
    async (article, noteText = "") => {
      await approveArticleById(article.id, {
        noteText,
        expectedVersion: article.version,
      });
      setFeedback(`Đã duyệt bài của ${article.authorName}`);
      await reload({ silent: true });
    },
    [reload]
  );

  const returnToReporter = useCallback(
    async (article, noteText = "") => {
      await rejectArticleById(article.id, {
        noteText,
        expectedVersion: article.version,
      });
      setFeedback(`Đã trả lại bài cho ${article.authorName}`);
      await reload({ silent: true });
    },
    [reload]
  );

  const publish = useCallback(
    async (article) => {
      await publishArticleById(article.id, { expectedVersion: article.version });
      setFeedback(`Đã xuất bản bài của ${article.authorName}`);
      await reload({ silent: true });
    },
    [reload]
  );

  return {
    queue: filteredQueue,
    selectedArticle,
    selectedId,
    setSelectedId,
    searchQuery,
    setSearchQuery,
    approve,
    returnToReporter,
    publish,
    counts,
    approvedPool,
    setApprovedPool,
    isLoading,
    error,
    feedback,
    setFeedback,
    reload,
  };
}
