import { asyncHandler } from "../utils/asyncHandler.js";
import * as userService from "../services/userService.js";

export const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getCurrentUser(req.user);
  res.status(200).json(user);
});
