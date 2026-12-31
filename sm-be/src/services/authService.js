import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import * as userRepository from "../repositories/userRepository.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppErrors.js";
import { signAccessToken } from "../auth/jwtService.js";
import { mapUserToDto } from "./userService.js";

const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8hY4J8o4M4a8V2c6j1F1E6pP1pP1pG";

export async function login({ email, password }) {
  const user = await userRepository.findAuthByEmail(email);
  const hashToCompare = user?.password_hash || DUMMY_PASSWORD_HASH;
  const passwordMatched = await bcrypt.compare(password, hashToCompare);

  if (!user || !user.password_hash || !passwordMatched) {
    throw new UnauthorizedError("Email hoặc mật khẩu không chính xác");
  }

  if (user.is_active === false) {
    throw new ForbiddenError("Tài khoản của bạn đã bị tạm khóa, vui lòng liên hệ Quản trị viên");
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const assignedCategories =
    user.role === "editor" ? await userRepository.findAssignedCategories(user.id) : [];

  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: env.jwt.expiresIn,
    user: mapUserToDto(user, assignedCategories),
  };
}
