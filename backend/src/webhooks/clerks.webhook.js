import express from "express";
import pool from "../config/db.js"
import { verifyWebhook } from "@clerk/backend/webhooks";


const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const signingSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;

        if (!signingSecret) {
          res.status(503).json({ message: "Webhook secret is not provided" });
          return;
        }

        // clerk's verifier expects a Web reqs with the raw body;
        // express.raw gives a buffer
        const payload = Buffer.isBuffer(req.body)
          ? req.body.toString("utf8")
          : String(req.body);

        const request = new Request("http://internal/webhooks/clerk", {
          method: "POST",
          headers: new Headers(req.headers),
          body: payload,
        });

        // throws if the signature is wrong or the body was tempered with;
        // only then do we trust evt.
        const evt = await verifyWebhook(request, { signingSecret });

        if (evt.type === "user.created" || evt.type === "user.updated") {
          const u = evt.data;

          const email =
            u.email_addresses?.find((e) => e.id === u.primary_email_address_id)
              ?.email_address ?? u.email_addresses?.[0]?.email_address;

          const fullName =
            [u.first_name, u.last_name].filter(Boolean).join(" ") ||
            u.username ||
            email?.split("@")[0];

          const profilePic = u.image_url || "";

          await pool.query(
            `INSERT INTO users (clerk_id, email, full_name, profile_pic)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (clerk_id)
         DO UPDATE SET
            email = EXCLUDED.email,
            full_name = EXCLUDED.full_name,
            profile_pic = EXCLUDED.profile_pic,
            updated_at = CURRENT_TIMESTAMP`,
            [u.id, email, fullName, profilePic],
          );
        }

        if (evt.type === "user.deleted") {
          if (evt.data.id)
            await pool.query("DELETE FROM users WHERE clerk_id=$1", [
              evt.data.id,
            ]);
        }

        res.status(200).json({ received: true });
    } catch (error) {
        console.err("Error in Clerk webhook:", error);
        res.status(400).json({ message: "Webhook verification failed" });
    }
})

export default router;