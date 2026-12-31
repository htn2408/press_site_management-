import { Router } from "express";
import { authorizeRoles } from "../auth/authMiddleware.js";
import { editorAuthMiddleware } from "../auth/editorAuthMiddleware.js";
import * as editorArticleController from "../controllers/editorArticleController.js";

const router = Router();

router.use(editorAuthMiddleware);

router.get("/counts", editorArticleController.getSidebarCounts);
router.get("/", editorArticleController.listArticles);

router.get("/:id", editorArticleController.getArticleDetail);
router.put("/:id", editorArticleController.updateArticle);

router.post("/:id/approve", editorArticleController.approveArticle);
router.post("/:id/reject", editorArticleController.rejectArticle);
router.post(
  "/:id/publish",
  authorizeRoles("managing_editor", "admin"),
  editorArticleController.publishArticle
);

export default router;
