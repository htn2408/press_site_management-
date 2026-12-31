import { Router } from "express";
import { reporterAuthMiddleware } from "../auth/reporterAuthMiddleware.js";
import * as reporterArticleController from "../controllers/reporterArticleController.js";

const router = Router();

router.use(reporterAuthMiddleware);

router.get("/counts", reporterArticleController.getSidebarCounts);
router.get("/", reporterArticleController.listArticles);
router.post("/", reporterArticleController.createArticle);

router.get("/:id", reporterArticleController.getArticleDetail);
router.put("/:id", reporterArticleController.updateArticle);
router.delete("/:id", reporterArticleController.deleteDraft);

router.post("/:id/submit", reporterArticleController.submitArticle);
router.post("/:id/withdraw", reporterArticleController.withdrawArticle);
router.post("/:id/notes", reporterArticleController.addInternalNote);
router.post("/:id/edit-requests", reporterArticleController.createEditRequest);
router.post("/:id/revisions/:revisionId/restore", reporterArticleController.restoreRevision);

export default router;
