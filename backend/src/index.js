import "dotenv/config"
import express, { urlencoded } from "express";
import pool from "./config/db.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors"


const app = express();
const PORT = process.env.PORT;
const FRONTEND_URL = process.env.FRONTEND_URL;


app.use(express.json({ urlencoded: true }));
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
})

app.listen(PORT, () => {
    console.log(`Server is listing on PORT ${PORT}`)
});