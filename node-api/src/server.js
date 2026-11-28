import "dotenv/config";
import cors from "cors";
import express from "express";
import process from "node:process";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));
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
