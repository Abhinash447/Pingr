import "./config/env.js";

import fs from "fs";
import path from "path";

import express from "express";
import pool from "./config/db.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import job from "./lib/cron.js";
import clerkWebhook from "./webhooks/clerks.webhook.js";

import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";
import { app, server } from "./lib/socket.js";


const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL;

const publicDir = path.join(process.cwd(), "public");

// 1. CORS
app.use(cors({origin: FRONTEND_URL,credentials: true}));

// 2. Clerk webhook FIRST (raw body required)
app.use(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook,
);

// 3. JSON parser for other routes
app.use(express.json());

// 4. URL encoded parser if needed
app.use(express.urlencoded({ extended: true }));

// 5. Clerk middleware
app.use(clerkMiddleware());

// Health check
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      ok: true,
      database: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    res.status(503).json({
      ok: false,
      database: "unavailable",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("api/messages", messageRoutes);

// Static files
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));

  app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

server.listen(PORT, () => {
  console.log(`Server is listening on PORT ${PORT}`);

  if (process.env.NODE_ENV === "production") {
    job.start();
  }
});
