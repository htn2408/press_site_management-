import { useEffect } from "react";

export default function useClickOutside(refs, handler, active = true) {
  useEffect(() => {
    if (!active) return undefined;

    const listener = (e) => {
      const inside = refs.some(
        (r) => r.current && r.current.contains(e.target)
      );
      if (!inside) handler();
    };

    document.addEventListener("click", listener);
    return () => document.removeEventListener("click", listener);
  }, [refs, handler, active]);
}
