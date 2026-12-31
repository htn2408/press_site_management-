import { asyncHandler } from "../utils/asyncHandler.js";
import { validateLoginPayload } from "../validation/authValidation.js";
import * as authService from "../services/authService.js";
import * as userService from "../services/userService.js";

export const login = asyncHandler(async (req, res) => {
  const payload = validateLoginPayload(req.body);
  const result = await authService.login(payload);
  res.status(200).json(result);
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getCurrentUser(req.user);
  res.status(200).json(user);
});

export const logout = asyncHandler(async (_req, res) => {
  res.status(200).json({ message: "Đã đăng xuất thành công" });
});
