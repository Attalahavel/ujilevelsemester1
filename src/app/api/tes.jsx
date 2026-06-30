import { getPool } from "./src/lib/db.js";

async function testConnection() {
  try {
    const pool = getPool();
    const [rows] = await pool.query("SELECT 1");
    console.log("MySQL connected! Test result:", rows);
  } catch (error) {
    console.error("MySQL connection failed:", error);
  }
}

testConnection();
