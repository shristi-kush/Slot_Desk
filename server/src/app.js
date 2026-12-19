import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import driveRoutes from "./routes/driveRoutes.js";
import slotRoutes from "./routes/slotRoutes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/drives", driveRoutes);
  app.use("/api/slots", slotRoutes);
  app.use("/api/bookings", bookingRoutes);

  app.use(errorHandler);

  return app;
}
