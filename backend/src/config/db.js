const { Pool } = require("pg");

// For Production
// const pool = new Pool({
//     connectionString: process.env.DATABASE_URL,
// });

// For Local server
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "pinger",
  password: "newPassword123!",
  port: 5432,
});

async function checkConnection() {
  try {
    await pool.connect();
    console.log("PSQL Connected Successfully!");

    // const res = await pool.query("SELECT NOW()");
    // console.log(res.rows[0]);
  } catch (error) {
    console.error("Database Error", error.message);
  }
}

checkConnection();

module.exports = pool;

// table name 
