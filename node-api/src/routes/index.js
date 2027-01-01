import { Router } from "express";
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import { createResourceRouter } from "./resourceRoutes.js";

const router = Router();
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/dashboard", dashboardRoutes);
router.use(
  "/farmers",
  createResourceRouter({
    collection: "farmers",
    requiredFields: ["farmerId", "fullName"],
  }),
);
router.use(
  "/employees",
  createResourceRouter({
    collection: "employees",
    requiredFields: ["employeeId", "fullName", "position"],
  }),
);
router.use(
  "/production",
  createResourceRouter({
    collection: "production",
    requiredFields: ["date", "batchNumber", "greenLeafWeightKg", "farmerId"],
  }),
);
router.use(
  "/sales",
  createResourceRouter({
    collection: "sales",
    requiredFields: [
      "saleDate",
      "batchId",
      "teaType",
      "marketType",
      "quantityKg",
      "unitPriceLkr",
    ],
  }),
);

export default router;
