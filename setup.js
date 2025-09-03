const pool = require("./db");

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS roles (
      id SERIAL PRIMARY KEY,
      name VARCHAR(50) UNIQUE
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100) UNIQUE,
      password VARCHAR(255),
      role_id INT REFERENCES roles(id)
    );
  `);
}

async function insertRoles() {
  const roles = ["Admin", "IT Manager", "IT Specialist", "User"];
  for (let role of roles) {
    await pool.query(
      "INSERT INTO roles (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
      [role]
    );
  }
}

async function setup() {
  await initDB();
  await insertRoles();
  console.log("✅ Database setup completed");
  process.exit();
}

setup();
