import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LIST_POLL_INTERVAL_MS } from "../constants/apiConfig.js";
import {
  listAdminEditRequests,
  resolveAdminEditRequest,
  dismissAdminEditRequest,
  returnArticleFromEditRequest,
} from "../services/adminArticleService.js";
import useSilentPolling from "./useSilentPolling.js";

export default function useEditRequests({ searchQuery = "", onAfterMutation } = {}) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("open");
  const [selectedId, setSelectedId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");

  const abortRef = useRef(null);

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) setIsLoading(true);
      setError("");

      try {
        const rows = await listAdminEditRequests({
          status: statusFilter,
          search: searchQuery,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setItems(rows);
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Không thể tải danh sách đề nghị sửa");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    },
    [statusFilter, searchQuery]
  );

  useEffect(() => {
    reload();
    return () => abortRef.current?.abort();
  }, [reload]);

  useSilentPolling(() => reload({ silent: true }), LIST_POLL_INTERVAL_MS);

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && items.some((item) => item.id === selectedId)) {
      return selectedId;
    }
    return items[0]?.id ?? null;
  }, [items, selectedId]);

  const selectedRequest = useMemo(
    () => items.find((item) => item.id === effectiveSelectedId) ?? null,
    [items, effectiveSelectedId]
  );

  const runMutation = useCallback(
    async (actionFn) => {
      setIsMutating(true);
      try {
        const result = await actionFn();
        await Promise.all([reload({ silent: true }), onAfterMutation?.()]);
        return result;
      } finally {
        setIsMutating(false);
      }
    },
    [reload, onAfterMutation]
  );

  const resolve = useCallback(
    (requestId, resolutionNote) =>
      runMutation(() => resolveAdminEditRequest(requestId, { resolutionNote })),
    [runMutation]
  );

  const dismiss = useCallback(
    (requestId, resolutionNote) =>
      runMutation(() => dismissAdminEditRequest(requestId, { resolutionNote })),
    [runMutation]
  );

  const returnArticle = useCallback(
    (requestId, resolutionNote) =>
      runMutation(() => returnArticleFromEditRequest(requestId, { resolutionNote })),
    [runMutation]
  );

  return {
    items,
    statusFilter,
    setStatusFilter,
    selectedRequest,
    selectedId: effectiveSelectedId,
    setSelectedId,
    isLoading,
    isMutating,
    error,
    reload,
    resolve,
    dismiss,
    returnArticle,
  };
}
