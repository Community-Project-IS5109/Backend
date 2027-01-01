import { Router } from "express";
import { getSummary } from "../controllers/dashboardController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();
router.get(
  "/summary",
  requireAuth,
  requireRole("admin", "manager"),
  getSummary,
);

export default router;
