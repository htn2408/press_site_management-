import { useEffect, useRef } from "react";

export default function useBeforeUnload(shouldWarn, onBeforeUnloadSync) {
  const callbackRef = useRef(onBeforeUnloadSync);
  callbackRef.current = onBeforeUnloadSync;

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!shouldWarn) return undefined;
      callbackRef.current?.();
      e.preventDefault();
      e.returnValue = "";
      return "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [shouldWarn]);
}
