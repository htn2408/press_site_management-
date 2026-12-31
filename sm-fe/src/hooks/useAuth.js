import { useContext } from "react";
import { AuthContext } from "../contexts/authContextValue.js";

export default function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return ctx;
}
