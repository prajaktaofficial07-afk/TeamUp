const mysql = require("mysql2");
require("dotenv").config();

// Create connection
const connection = process.env.DATABASE_URL
  ? mysql.createConnection(process.env.DATABASE_URL)
  : mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "root",
      database: process.env.DB_NAME || "teamup"
    });

connection.connect((err) => {
  if (err) {
    console.error("❌ Failed to connect to MySQL database:", err.message);
    process.exit(1);
  }
  console.log("✅ Connected to MySQL database.");

  const migrations = [
    {
      name: "Make users password nullable",
      sql: "ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL"
    },
    {
      name: "Make message column nullable",
      sql: "ALTER TABLE project_messages MODIFY COLUMN message TEXT NULL"
    },
    {
      name: "Add file_data column",
      sql: "ALTER TABLE project_messages ADD COLUMN file_data LONGTEXT NULL"
    },
    {
      name: "Add file_name column",
      sql: "ALTER TABLE project_messages ADD COLUMN file_name VARCHAR(255) NULL"
    },
    {
      name: "Add file_type column",
      sql: "ALTER TABLE project_messages ADD COLUMN file_type VARCHAR(100) NULL"
    }
  ];

  let migrationIndex = 0;

  function runNextMigration() {
    if (migrationIndex >= migrations.length) {
      console.log("🎉 Database schema migration completed successfully!");
      connection.end();
      return;
    }

    const migration = migrations[migrationIndex];
    console.log(`⏳ Running: ${migration.name}...`);

    connection.query(migration.sql, (err) => {
      if (err) {
        // If column already exists (ER_DUP_FIELDNAME - Code 1060), ignore it
        if (err.errno === 1060) {
          console.log(`ℹ️ Column already exists, skipping.`);
        } else {
          console.error(`❌ Error running migration "${migration.name}":`, err.message);
          connection.end();
          process.exit(1);
        }
      } else {
        console.log(`✅ Success: ${migration.name}`);
      }
      migrationIndex++;
      runNextMigration();
    });
  }

  runNextMigration();
});
