import { getAuth } from "@clerk/express";
import pool from "../config/db.js";

export async function protectRoute(req, res, next) {
    try {
        const { userId } = getAuth(req);
        
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const result = await pool.query("SELECT clerk_id, email, full_name, profile_pic FROM users WHERE clerk_id=$1", [userId]);

        if (result.rows[0].length === 0) {
          res.status(404).json({ message: "User not found!" });
          return;
        }

        req.user = result.rows[0];
        next();
    } catch (error) {
        console.error("Error in protectRoute middleware:", error.message);
        res.status(500).json("Internal server error!");
    }
}