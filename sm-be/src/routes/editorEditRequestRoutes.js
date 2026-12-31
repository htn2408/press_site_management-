import { Router } from "express";
import { editorAuthMiddleware } from "../auth/editorAuthMiddleware.js";
import * as editorEditRequestController from "../controllers/editorEditRequestController.js";

const router = Router();

router.use(editorAuthMiddleware);

router.get("/", editorEditRequestController.listEditRequests);
router.post("/:requestId/resolve", editorEditRequestController.resolveEditRequest);
router.post("/:requestId/dismiss", editorEditRequestController.dismissEditRequest);
router.post("/:requestId/return-article", editorEditRequestController.returnArticleFromRequest);

export default router;
