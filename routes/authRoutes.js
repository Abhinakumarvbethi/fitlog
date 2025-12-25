const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

// auth middleware
function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login");
}

// Home page
router.get("/", (req, res) => {
  res.render("index");
});

// Register form
router.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// Handle register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.render("register", { error: "All fields are required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (rows.length > 0) {
      return res.render("register", { error: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Something went wrong. Try again." });
  }
});

// Login form
router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// Handle login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.render("login", { error: "All fields are required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.render("login", { error: "Invalid email or password" });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.render("login", { error: "Invalid email or password" });
    }

    req.session.userId = user.id;
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Something went wrong. Try again." });
  }
});

// ✅ FIXED DASHBOARD ROUTE
router.get("/dashboard", isLoggedIn, async (req, res) => {
  try {
    const userId = req.session.userId;

    const [[workouts]] = await pool.query(
      `
      SELECT 
        COUNT(*) AS totalWorkouts,
        COALESCE(SUM(duration_minutes), 0) AS totalMinutes
      FROM workouts
      WHERE user_id = ?
      `,
      [userId]
    );

    const [[meals]] = await pool.query(
      `
      SELECT COALESCE(SUM(calories), 0) AS totalCalories
      FROM meals
      WHERE user_id = ?
      `,
      [userId]
    );

    // 🔥 FLAT DATA (matches dashboard.ejs)
    res.render("dashboard", {
      totalWorkouts: workouts.totalWorkouts || 0,
      totalMinutes: workouts.totalMinutes || 0,
      totalCalories: meals.totalCalories || 0
    });

  } catch (err) {
    console.error(err);
    res.render("dashboard", {
      totalWorkouts: 0,
      totalMinutes: 0,
      totalCalories: 0
    });
  }
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

module.exports = router;
