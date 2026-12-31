import { asyncHandler } from "../utils/asyncHandler.js";
import { validatePagination } from "../validation/articleValidation.js";
import * as mediaService from "../services/mediaService.js";

export const uploadMedia = asyncHandler(async (req, res) => {
  const asset = await mediaService.uploadImage(req.file, req.user);
  res.status(201).json(asset);
});

export const listMedia = asyncHandler(async (req, res) => {
  const pagination = validatePagination(req.query);
  const result = await mediaService.listMedia(req.user, pagination);
  res.status(200).json(result);
});
