const mysql = require("mysql2");
require("dotenv").config();

const db = process.env.DATABASE_URL
  ? mysql.createPool(process.env.DATABASE_URL)
  : mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

db.getConnection((err, conn) => {
  if (err) {
    console.log("❌ Database connection failed:", err);
  } else {
    console.log("✅ MySQL Pool Connected");
    conn.query("SHOW TABLES", (err, results) => {
      conn.release();
      if (!err) {
        console.log("📊 Available tables in database:", results.map(row => Object.values(row)[0]));
      }
    });
  }
});

module.exports = db;