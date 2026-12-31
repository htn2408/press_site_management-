import { useMemo } from "react";
import useAuth from "./useAuth.js";

function formatDateLabel(date = new Date()) {
  const weekday = date.toLocaleDateString("vi-VN", { weekday: "long" });
  const rest = date.toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const cap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${cap}, ${rest}`;
}

export default function useCurrentUser() {
  const { user, isLoading, error, refreshUser } = useAuth();
  const dateLabel = useMemo(() => formatDateLabel(), []);

  return {
    user,
    isLoading,
    error,
    reload: refreshUser,
    dateLabel,
  };
}
