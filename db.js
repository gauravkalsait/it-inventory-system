const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",       // change if you set a custom username
  host: "localhost",
  database: "it_inventory",
  password: "post123",  // replace with your password
  port: 5432,
});

pool.connect()
  .then(() => console.log("Connected to PostgreSQL ✅"))
  .catch(err => console.error("DB connection error:", err));

module.exports = pool;
