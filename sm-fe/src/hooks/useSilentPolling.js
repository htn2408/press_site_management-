import { useEffect, useRef } from "react";

export default function useSilentPolling(callback, intervalMs, { enabled = true } = {}) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled || !intervalMs || intervalMs <= 0) return undefined;

    const tick = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      callbackRef.current?.();
    };

    const timer = setInterval(tick, intervalMs);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        callbackRef.current?.();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, intervalMs]);
}
