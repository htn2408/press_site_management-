import * as homepageSlotService from "../services/homepageSlotService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAdminHomepageSlots = asyncHandler(async (_req, res) => {
  const result = await homepageSlotService.getAdminHomepageSlots();
  res.json(result);
});

export const saveAdminHomepageSlots = asyncHandler(async (req, res) => {
  const result = await homepageSlotService.saveAdminHomepageSlots(req.body, req.user);
  res.json(result);
});

export const getPublicHomepage = asyncHandler(async (_req, res) => {
  const result = await homepageSlotService.getPublicHomepage();
  res.json(result);
});
