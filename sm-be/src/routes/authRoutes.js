import { Router } from "express";
import { authenticate } from "../auth/authMiddleware.js";
import * as authController from "../controllers/authController.js";

const router = Router();

router.post("/login", authController.login);
router.get("/me", authenticate, authController.getMe);
router.post("/logout", authenticate, authController.logout);

export default router;
