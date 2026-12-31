import { asyncHandler } from "../utils/asyncHandler.js";
import * as categoryService from "../services/categoryService.js";

export const listCategories = asyncHandler(async (_req, res) => {
  const items = await categoryService.listCategoryTree();
  res.status(200).json({ items });
});
