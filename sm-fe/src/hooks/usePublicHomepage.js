import { useEffect, useState } from "react";
import { getPublicHomepage } from "../services/homepageSlotService.js";

export default function usePublicHomepage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    getPublicHomepage({ signal: controller.signal })
      .then((res) => {
        if (mounted && res?.sections) {
          setData(res);
        }
      })
      .catch(() => {
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  return data;
}
