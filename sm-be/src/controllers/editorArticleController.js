import { asyncHandler } from "../utils/asyncHandler.js";
import {
  validateEditorListQuery,
  validateEditorSavePayload,
  validateApprovePayload,
  validateRejectPayload,
  validatePublishPayload,
} from "../validation/editorArticleValidation.js";
import * as editorArticleService from "../services/editorArticleService.js";

export const listArticles = asyncHandler(async (req, res) => {
  const filters = validateEditorListQuery(req.query);
  const items = await editorArticleService.listArticles(req.user, filters);
  res.status(200).json({ items });
});

export const getSidebarCounts = asyncHandler(async (req, res) => {
  const counts = await editorArticleService.getSidebarCounts(req.user);
  res.status(200).json(counts);
});

export const getArticleDetail = asyncHandler(async (req, res) => {
  const article = await editorArticleService.getArticleDetail(req.params.id, req.user);
  res.status(200).json(article);
});

export const updateArticle = asyncHandler(async (req, res) => {
  const payload = validateEditorSavePayload(req.body);
  const updated = await editorArticleService.updateArticle(req.params.id, payload, req.user);
  res.status(200).json(updated);
});

export const approveArticle = asyncHandler(async (req, res) => {
  const payload = validateApprovePayload(req.body);
  const approved = await editorArticleService.approveArticle(req.params.id, payload, req.user);
  res.status(200).json(approved);
});

export const rejectArticle = asyncHandler(async (req, res) => {
  const payload = validateRejectPayload(req.body);
  const rejected = await editorArticleService.rejectArticle(req.params.id, payload, req.user);
  res.status(200).json(rejected);
});

export const publishArticle = asyncHandler(async (req, res) => {
  const payload = validatePublishPayload(req.body);
  const published = await editorArticleService.publishArticle(req.params.id, payload, req.user);
  res.status(200).json(published);
});
