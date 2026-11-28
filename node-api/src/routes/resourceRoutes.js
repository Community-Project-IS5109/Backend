import { Router } from "express";
import { createResourceController } from "../controllers/resourceController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function createResourceRouter(options) {
  const router = Router();
  const controller = createResourceController(options);

  router.use(requireAuth);
  router.get("/", asyncHandler(controller.list));
  router.get("/:id", asyncHandler(controller.get));
  router.post("/", asyncHandler(controller.create));
  router.patch("/:id", asyncHandler(controller.update));
  router.delete("/:id", asyncHandler(controller.remove));

  return router;
}
