import { useState, useEffect } from "react";
import { ARTICLE_CATEGORIES } from "../constants/editorData.js";
import { fetchCategories } from "../services/categoryService.js";

export default function useCategories() {
  const [categories, setCategories] = useState(ARTICLE_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories({ signal: controller.signal })
      .then((items) => {
        if (Array.isArray(items) && items.length > 0) {
          setCategories(items);
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setCategories(ARTICLE_CATEGORIES);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return { categories, isLoading };
}
