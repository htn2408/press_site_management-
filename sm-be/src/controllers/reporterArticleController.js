import { asyncHandler } from "../utils/asyncHandler.js";
import {
  validateSaveArticlePayload,
  validateSubmitPayload,
  validateActionVersionPayload,
  validateNotePayload,
  validateListQuery,
} from "../validation/articleValidation.js";
import { validateCreateEditRequestPayload } from "../validation/editRequestValidation.js";
import * as reporterArticleService from "../services/reporterArticleService.js";

export const listArticles = asyncHandler(async (req, res) => {
  const filters = validateListQuery(req.query);
  const items = await reporterArticleService.listArticles(req.user, filters);
  res.status(200).json({ items });
});

export const getSidebarCounts = asyncHandler(async (req, res) => {
  const counts = await reporterArticleService.getSidebarCounts(req.user);
  res.status(200).json(counts);
});

export const getArticleDetail = asyncHandler(async (req, res) => {
  const article = await reporterArticleService.getArticleDetail(req.params.id, req.user);
  res.status(200).json(article);
});

export const createArticle = asyncHandler(async (req, res) => {
  const payload = validateSaveArticlePayload(req.body);
  const created = await reporterArticleService.createArticle(payload, req.user);
  res.status(201).json(created);
});

export const updateArticle = asyncHandler(async (req, res) => {
  const payload = validateSaveArticlePayload(req.body);
  const updated = await reporterArticleService.updateArticle(req.params.id, payload, req.user);
  res.status(200).json(updated);
});

export const submitArticle = asyncHandler(async (req, res) => {
  const payload = validateSubmitPayload(req.body);
  const submitted = await reporterArticleService.submitArticle(req.params.id, payload, req.user);
  res.status(200).json(submitted);
});

export const withdrawArticle = asyncHandler(async (req, res) => {
  const payload = validateActionVersionPayload(req.body);
  const withdrawn = await reporterArticleService.withdrawArticle(req.params.id, payload, req.user);
  res.status(200).json(withdrawn);
});

export const deleteDraft = asyncHandler(async (req, res) => {
  const result = await reporterArticleService.deleteDraft(req.params.id, req.user);
  res.status(200).json(result);
});

export const addInternalNote = asyncHandler(async (req, res) => {
  const payload = validateNotePayload(req.body);
  const note = await reporterArticleService.addInternalNote(req.params.id, payload, req.user);
  res.status(201).json(note);
});

export const createEditRequest = asyncHandler(async (req, res) => {
  const payload = validateCreateEditRequestPayload(req.body);
  const request = await reporterArticleService.createEditRequest(req.params.id, payload, req.user);
  res.status(201).json(request);
});

export const restoreRevision = asyncHandler(async (req, res) => {
  const payload = validateActionVersionPayload(req.body);
  const restored = await reporterArticleService.restoreRevision(
    req.params.id,
    req.params.revisionId,
    payload,
    req.user
  );
  res.status(200).json(restored);
});
