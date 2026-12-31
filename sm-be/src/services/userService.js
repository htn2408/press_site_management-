import * as userRepository from "../repositories/userRepository.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppErrors.js";
import { ROLE_LABELS_VI } from "../utils/statusLabels.js";

export function mapUserToDto(user, assignedCategories = []) {
  return {
    id: user.id,
    fullName: user.full_name,
    penName: user.pen_name ?? "",
    displayName: user.pen_name || user.full_name,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABELS_VI[user.role] || user.role,
    avatarUrl: user.avatar_url ?? null,
    assignedCategories,
  };
}

export async function getCurrentUser(currentUser) {
  const user = await userRepository.findById(currentUser.id);
  if (!user) {
    throw new UnauthorizedError("Tài khoản không tồn tại trong hệ thống");
  }
  if (user.is_active === false) {
    throw new ForbiddenError("Tài khoản của bạn đã bị tạm khóa, vui lòng liên hệ Quản trị viên");
  }

  const assignedCategories =
    user.role === "editor" ? await userRepository.findAssignedCategories(user.id) : [];

  return mapUserToDto(user, assignedCategories);
}
