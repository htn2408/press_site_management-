import { Router } from "express";
import * as homepageSlotController from "../controllers/homepageSlotController.js";

const router = Router();

router.get("/homepage", homepageSlotController.getPublicHomepage);

export default router;
