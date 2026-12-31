import { useCallback, useEffect, useRef, useState } from "react";
import { DETAIL_POLL_INTERVAL_MS } from "../constants/apiConfig.js";
import { getAdminArticleById } from "../services/adminArticleService.js";
import useSilentPolling from "./useSilentPolling.js";

export default function useAdminArticleDetail(
  articleId,
  { refreshKey = 0, pollMs = DETAIL_POLL_INTERVAL_MS } = {}
) {
  const [detail, setDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const abortRef = useRef(null);

  const fetchDetail = useCallback(
    async ({ silent = false } = {}) => {
      if (!articleId) {
        setDetail(null);
        setIsLoadingDetail(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) setIsLoadingDetail(true);

      try {
        const data = await getAdminArticleById(articleId, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setDetail(data);
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (!silent && !controller.signal.aborted) {
          setDetail(null);
        }
      } finally {
        if (!silent && !controller.signal.aborted) {
          setIsLoadingDetail(false);
        }
      }
    },
    [articleId]
  );

  useEffect(() => {
    fetchDetail({ silent: false });
    return () => abortRef.current?.abort();
  }, [fetchDetail, refreshKey]);

  useSilentPolling(() => fetchDetail({ silent: true }), pollMs, {
    enabled: Boolean(articleId),
  });

  return { detail, isLoadingDetail, reloadDetail: fetchDetail };
}
