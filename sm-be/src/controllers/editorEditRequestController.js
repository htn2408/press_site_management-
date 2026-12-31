import { asyncHandler } from "../utils/asyncHandler.js";
import {
  validateEditRequestListQuery,
  validateResolveEditRequestPayload,
} from "../validation/editRequestValidation.js";
import * as editorEditRequestService from "../services/editorEditRequestService.js";

export const listEditRequests = asyncHandler(async (req, res) => {
  const filters = validateEditRequestListQuery(req.query);
  const items = await editorEditRequestService.listEditRequests(req.user, filters);
  res.status(200).json({ items });
});

export const resolveEditRequest = asyncHandler(async (req, res) => {
  const payload = validateResolveEditRequestPayload(req.body, { requireNote: false });
  const updated = await editorEditRequestService.resolveEditRequest(
    req.params.requestId,
    payload,
    req.user
  );
  res.status(200).json(updated);
});

export const dismissEditRequest = asyncHandler(async (req, res) => {
  const payload = validateResolveEditRequestPayload(req.body, { requireNote: true });
  const updated = await editorEditRequestService.dismissEditRequest(
    req.params.requestId,
    payload,
    req.user
  );
  res.status(200).json(updated);
});

export const returnArticleFromRequest = asyncHandler(async (req, res) => {
  const payload = validateResolveEditRequestPayload(req.body, { requireNote: false });
  const updated = await editorEditRequestService.returnArticleFromRequest(
    req.params.requestId,
    payload,
    req.user
  );
  res.status(200).json(updated);
});
