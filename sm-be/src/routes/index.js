import { Router } from "express";
import authRoutes from "./authRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import mediaRoutes from "./mediaRoutes.js";
import reporterArticleRoutes from "./reporterArticleRoutes.js";
import editorArticleRoutes from "./editorArticleRoutes.js";
import editorEditRequestRoutes from "./editorEditRequestRoutes.js";
import homepageSlotRoutes from "./homepageSlotRoutes.js";
import publicHomepageRoutes from "./publicHomepageRoutes.js";
import userRoutes from "./userRoutes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "sm-be",
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/media", mediaRoutes);
router.use("/me", userRoutes);
router.use("/reporter/articles", reporterArticleRoutes);
router.use("/admin/articles", editorArticleRoutes);
router.use("/admin/edit-requests", editorEditRequestRoutes);
router.use("/admin/homepage-slots", homepageSlotRoutes);
router.use("/public", publicHomepageRoutes);

export default router;
