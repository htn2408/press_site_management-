import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import { getDefaultRouteForRole } from "../../services/authService.js";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cms-bg flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-[14px] text-cms-muted font-inter">
          <span
            aria-hidden="true"
            className="w-4 h-4 rounded-full border-2 border-cms-line border-t-cms-accent animate-spin"
          />
          <span>Đang xác thực phiên làm việc…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getDefaultRouteForRole(user?.role)} replace />;
  }

  return children;
}
