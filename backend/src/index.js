import "./config/env.js";

import fs from "fs";
import path from "path";

import express, { urlencoded } from "express";
import pool from "./config/db.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors"
import job from "./lib/cron.js";
import clerkWebhook from "./webhooks/clerks.webhook.js";

// It's important that you don't parse the webhook event data, it should be in the row format

const app = express();
const PORT = process.env.PORT;
const FRONTEND_URL = process.env.FRONTEND_URL;

const publicDir = path.join(process.cwd(), "public");


app.use(express.json({ urlencoded: true }));
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

app.use(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook,
);

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({ ok: true, database: "connected" });
    } catch (error) {
        console.error("Database health check failed:", error.message);
        res.status(503).json({ ok: false, database: "unavailable" });
    }
});

// If the public directory exists, serve the static files
// This is for production build
if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir))

    app.get("/{*any}", (req, res, next) => {
        res.sendFile(
            path.join(publicDir, "index.html"),
            (err) => next(err)
        );
    });
}

app.listen(PORT, () => {
    console.log(`Server is listing on PORT ${PORT}`);
    if (process.env.NODE_ENV==="production") job.start();
});