import "./env.js";
import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set to connect to Postgres.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkConnection() {
  try {
    const client = await pool.connect();
    console.log("PSQL Connected Successfully!");
    client.release();
  } catch (error) {
    console.error("Database Error:", error.message);
    process.exit(1);
  }
}

checkConnection();

export default pool;
