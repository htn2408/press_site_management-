import { Router } from "express";
import { reporterAuthMiddleware } from "../auth/reporterAuthMiddleware.js";
import * as userController from "../controllers/userController.js";

const router = Router();

router.use(reporterAuthMiddleware);

router.get("/", userController.getMe);

export default router;
