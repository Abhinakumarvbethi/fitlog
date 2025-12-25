const express = require("express");
const router = express.Router();
const pool = require("../config/db");

function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login");
}

// List workouts
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM workouts WHERE user_id = ? ORDER BY date DESC, created_at DESC",
      [req.session.userId]
    );
    res.render("workouts", { workouts: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading workouts");
  }
});

// New workout form
router.get("/new", isLoggedIn, (req, res) => {
  res.render("newWorkout");
});

// Create workout
router.post("/", isLoggedIn, async (req, res) => {
  const {
    date,
    exercise_name,
    sets,
    reps,
    weight_kg,
    duration_minutes,
    notes,
  } = req.body;

  try {
    await pool.query(
      `INSERT INTO workouts 
      (user_id, date, exercise_name, sets, reps, weight_kg, duration_minutes, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.session.userId,
        date,
        exercise_name,
        sets || null,
        reps || null,
        weight_kg || null,
        duration_minutes || null,
        notes || null,
      ]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged"); // 🔥 notify dashboards

    res.redirect("/workouts");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving workout");
  }
});

// Edit form
router.get("/edit/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;

  try {
    const [[workout]] = await pool.query(
      "SELECT * FROM workouts WHERE id = ? AND user_id = ?",
      [id, req.session.userId]
    );

    if (!workout) return res.redirect("/workouts");

    res.render("editWorkout", { workout });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading workout");
  }
});

// Save edit
router.post("/edit/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;
  const {
    date,
    exercise_name,
    sets,
    reps,
    weight_kg,
    duration_minutes,
    notes,
  } = req.body;

  try {
    await pool.query(
      `UPDATE workouts
       SET date = ?, exercise_name = ?, sets = ?, reps = ?, weight_kg = ?, duration_minutes = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [
        date,
        exercise_name,
        sets || null,
        reps || null,
        weight_kg || null,
        duration_minutes || null,
        notes || null,
        id,
        req.session.userId,
      ]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged");

    res.redirect("/workouts");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating workout");
  }
});

// Delete
router.post("/delete/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      "DELETE FROM workouts WHERE id = ? AND user_id = ?",
      [id, req.session.userId]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged");

    res.redirect("/workouts");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting workout");
  }
});

module.exports = router;
