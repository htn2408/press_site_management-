import { env } from "../config/env.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppErrors.js";
import { ROLE_LABELS_VI } from "../utils/statusLabels.js";
import { verifyAccessToken } from "./jwtService.js";

function extractBearerToken(req) {
  const authHeader = req.header("authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    throw new UnauthorizedError("Định dạng header xác thực không hợp lệ (cần Bearer token)");
  }
  return match[1].trim();
}

export function createAuthenticateMiddleware({ fallbackUser = null } = {}) {
  return function authenticateMiddleware(req, _res, next) {
    try {
      const token = extractBearerToken(req);
      if (token) {
        req.user = verifyAccessToken(token);
        return next();
      }

      if (env.devAuthFallback) {
        const devUserId = req.header("x-dev-user-id")?.trim() || fallbackUser?.id || "";
        const devRole = req.header("x-dev-user-role")?.trim() || fallbackUser?.role || "";
        if (devUserId && devRole) {
          req.user = { id: devUserId, role: devRole };
          return next();
        }
      }

      return next(new UnauthorizedError("Bạn cần đăng nhập để truy cập hệ thống tòa soạn"));
    } catch (err) {
      return next(err);
    }
  };
}

export const authenticate = createAuthenticateMiddleware();

export function authorizeRoles(...allowedRoles) {
  const allowedSet = new Set(allowedRoles);

  return function authorizeRolesMiddleware(req, _res, next) {
    if (!req.user?.role) {
      return next(new UnauthorizedError("Bạn cần đăng nhập để truy cập hệ thống tòa soạn"));
    }

    if (!allowedSet.has(req.user.role)) {
      const roleLabel = ROLE_LABELS_VI[req.user.role] || req.user.role;
      return next(
        new ForbiddenError(`${roleLabel} không có quyền thực hiện thao tác hoặc truy cập khu vực này`)
      );
    }

    return next();
  };
}
