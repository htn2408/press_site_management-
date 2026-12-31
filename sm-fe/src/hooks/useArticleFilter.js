import { useState, useMemo } from "react";

export default function useArticleFilter(articles = []) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((item) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      const haystack = `${item.title} ${item.category} ${item.updatedAt}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [articles, statusFilter, searchQuery]);

  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    filteredArticles,
  };
}
