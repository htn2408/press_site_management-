import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { UnauthorizedError } from "../errors/AppErrors.js";

function assertJwtSecret() {
  if (!env.jwt.secret) {
    throw new Error("Thiếu cấu hình biến môi trường JWT_SECRET");
  }
  return env.jwt.secret;
}

export function signAccessToken({ id, role }) {
  const secret = assertJwtSecret();
  return jwt.sign({ id, role }, secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export function verifyAccessToken(token) {
  const secret = assertJwtSecret();
  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded || typeof decoded !== "object" || !decoded.id || !decoded.role) {
      throw new UnauthorizedError("Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại");
    }
    return {
      id: String(decoded.id),
      role: String(decoded.role),
    };
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      throw err;
    }
    if (err?.name === "TokenExpiredError") {
      throw new UnauthorizedError("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
    }
    throw new UnauthorizedError("Token xác thực không hợp lệ, vui lòng đăng nhập lại");
  }
}
