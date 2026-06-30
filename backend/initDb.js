const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Prevent accidental database destruction in production environment
if (process.env.NODE_ENV === "production") {
  console.error("❌ CRITICAL ERROR: Database initialization script was BLOCKED. Running 'initDb.js' in production is unsafe because it drops existing database tables.");
  process.exit(1);
}

// Create connection (initially without database since schema.sql will create it)
const connection = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
});

connection.connect((err) => {
  if (err) {
    console.error("❌ Failed to connect to MySQL server:", err.message);
    console.error("\nPlease make sure MySQL Server is installed and running, and check credentials in backend/.env");
    process.exit(1);
  }
  console.log("✅ Connected to MySQL server.");

  const schemaPath = path.join(__dirname, "../database/schema.sql");
  let schemaSql;
  try {
    schemaSql = fs.readFileSync(schemaPath, "utf8");
  } catch (readErr) {
    console.error("❌ Failed to read schema.sql:", readErr.message);
    connection.end();
    process.exit(1);
  }

  // Remove SQL line comments
  const cleanSql = schemaSql.replace(/--.*$/gm, "");

  // Split SQL commands by semicolon, removing blank lines
  const queries = cleanSql
    .split(";")
    .map((query) => query.trim())
    .filter((query) => query.length > 0);

  let queryIndex = 0;

  function runNextQuery() {
    if (queryIndex >= queries.length) {
      console.log("🎉 Database schema initialized successfully!");
      connection.end();
      return;
    }

    const sql = queries[queryIndex];
    connection.query(sql, (err) => {
      if (err) {
        console.error(`❌ Error executing database setup query #${queryIndex + 1}:`, err.message);
        console.error("SQL query was:", sql);
        connection.end();
        process.exit(1);
      }
      queryIndex++;
      runNextQuery();
    });
  }

  runNextQuery();
});
