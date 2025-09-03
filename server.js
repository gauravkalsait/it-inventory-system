const express = require("express");
const cors = require("cors");
const pool = require("./db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET_KEY = "supersecretkey"; // change this to something strong in real app

const app = express();
app.use(express.json());
app.use(cors());

// Test route
app.get("/", (req, res) => {
  res.send("IT Inventory System with PostgreSQL 🚀");
});

// Example: fetch roles
app.get("/roles", async (req, res) => {
  const result = await pool.query("SELECT * FROM roles");
  res.json(result.rows);
});

// Register User
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get role_id
    const roleResult = await pool.query("SELECT id FROM roles WHERE name = $1", [role]);
    if (roleResult.rows.length === 0) {
      return res.status(400).json({ error: "Invalid role" });
    }
    const role_id = roleResult.rows[0].id;

    // Insert user
    await pool.query(
      "INSERT INTO users (name, email, password, role_id) VALUES ($1, $2, $3, $4)",
      [name, email, hashedPassword, role_id]
    );

    res.json({ message: "User registered successfully ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login User
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const userResult = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (userResult.rows.length === 0) {
      return res.status(400).json({ error: "User not found" });
    }

    const user = userResult.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid password" });
    }

    // Get role name
    const roleResult = await pool.query("SELECT name FROM roles WHERE id = $1", [user.role_id]);
    const roleName = roleResult.rows[0].name;

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: roleName },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful ✅", token, role: roleName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});



const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
