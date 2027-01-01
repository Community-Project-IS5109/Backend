import "dotenv/config";
import cors from "cors";
import express from "express";
import process from "node:process";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://frontend-lyart-theta-85.vercel.app",
  ...(process.env.CORS_ORIGIN ?? "").split(","),
]
  .filter(Boolean)
  .map((origin) => origin.trim().replace(/\/+$/, ""));

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) =>
  res.json({
    name: "Forest Hill Tea API",
    version: "v1",
    health: "/health",
    routes: {
      signup: "POST /api/v1/auth/signup",
      login: "POST /api/v1/auth/login",
      refresh: "POST /api/v1/auth/refresh",
      currentUser: "GET /api/v1/auth/me",
      farmers: "/api/v1/farmers",
      employees: "/api/v1/employees",
      production: "/api/v1/production",
      sales: "/api/v1/sales",
      dashboardSummary: "GET /api/v1/dashboard/summary",
      admin: "/api/v1/admin",
    },
  }),
);
app.get("/health", (req, res) =>
  res.json({ status: "ok", service: "forest-hill-tea-api" }),
);
app.use("/api/v1", apiRoutes);
app.use((req, res) => res.status(404).json({ error: "Route not found." }));
app.use(errorHandler);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () =>
  console.log(`Forest Hill Tea API listening on port ${port}`),
);
