import { useState, useCallback } from "react";

export default function useMegaMenu() {
  const [open, setOpen] = useState(false);

  const toggle = useCallback((e) => {
    e.stopPropagation();
    setOpen((v) => !v);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return { open, toggle, close };
}
