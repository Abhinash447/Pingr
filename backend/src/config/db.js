import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "pinger",
  password: "newPassword123!",
  port: 5432,
});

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
