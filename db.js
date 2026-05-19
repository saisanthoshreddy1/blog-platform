// ============================================
// Database Connection — PostgreSQL via `pg`
// Raw SQL queries only - no ORM
// ============================================

const { Pool } = require("pg");
require("dotenv").config();

// Initialize the pg connection pool
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "app_db",
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test the connection
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Database connected successfully at:", res.rows[0].now);
  }
});

// Query helper for clean execution of parameterized queries
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
