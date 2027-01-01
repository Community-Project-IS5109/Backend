import { Router } from "express";
import {
  approveUser,
  getPendingUsers,
  rejectUser,
} from "../controllers/adminController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));
router.get("/pending-users", asyncHandler(getPendingUsers));
router.post("/users/:uid/approve", asyncHandler(approveUser));
router.post("/users/:uid/reject", asyncHandler(rejectUser));

export default router;
