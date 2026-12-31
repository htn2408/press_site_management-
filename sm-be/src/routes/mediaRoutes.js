import { Router } from "express";
import { reporterAuthMiddleware } from "../auth/reporterAuthMiddleware.js";
import { uploadSingleImage } from "../middlewares/uploadMiddleware.js";
import * as mediaController from "../controllers/mediaController.js";

const router = Router();

router.use(reporterAuthMiddleware);

router.post("/upload", uploadSingleImage, mediaController.uploadMedia);
router.get("/", mediaController.listMedia);

export default router;
