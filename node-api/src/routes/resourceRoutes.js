import { Router } from "express";
import { createResourceController } from "../controllers/resourceController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function createResourceRouter(options) {
  const router = Router();
  const controller = createResourceController(options);

  router.use(requireAuth);
  router.get(
    "/",
    requireRole("admin", "manager", "data_entry"),
    asyncHandler(controller.list),
  );
  router.get(
    "/:id",
    requireRole("admin", "manager", "data_entry"),
    asyncHandler(controller.get),
  );
  router.post(
    "/",
    requireRole("admin", "manager", "data_entry"),
    asyncHandler(controller.create),
  );
  router.patch(
    "/:id",
    requireRole("admin", "manager", "data_entry"),
    asyncHandler(controller.update),
  );
  router.delete(
    "/:id",
    requireRole("admin", "manager", "data_entry"),
    asyncHandler(controller.remove),
  );

  return router;
}
