import { Router } from "express";
import {
  getCurrentUser,
  logIn,
  refreshSession,
  signUp,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.post("/signup", asyncHandler(signUp));
router.post("/login", asyncHandler(logIn));
router.post("/refresh", asyncHandler(refreshSession));
router.get("/me", requireAuth, getCurrentUser);

export default router;
