import { Router } from "express";
import { authenticate, authorizeRoles } from "../auth/authMiddleware.js";
import * as homepageSlotController from "../controllers/homepageSlotController.js";

const router = Router();

router.use(authenticate, authorizeRoles("managing_editor", "admin"));

router.get("/", homepageSlotController.getAdminHomepageSlots);
router.put("/", homepageSlotController.saveAdminHomepageSlots);

export default router;
