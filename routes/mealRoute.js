const express = require("express");
const router = express.Router();
const pool = require("../config/db");

function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login");
}

// List meals
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM meals WHERE user_id = ? ORDER BY date DESC, created_at DESC",
      [req.session.userId]
    );
    res.render("meals", { meals: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading meals");
  }
});

// New meal form
router.get("/new", isLoggedIn, (req, res) => {
  res.render("newMeal");
});

// Create meal
router.post("/", isLoggedIn, async (req, res) => {
  const {
    date,
    meal_type,
    food,
    calories,
    protein_g,
    carbs_g,
    fats_g,
    notes,
  } = req.body;

  try {
    await pool.query(
      `INSERT INTO meals
      (user_id, date, meal_type, food, calories, protein_g, carbs_g, fats_g, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.session.userId,
        date,
        meal_type,
        food,
        calories || null,
        protein_g || null,
        carbs_g || null,
        fats_g || null,
        notes || null,
      ]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged");

    res.redirect("/meals");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving meal");
  }
});

// Edit form
router.get("/edit/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;

  try {
    const [[meal]] = await pool.query(
      "SELECT * FROM meals WHERE id = ? AND user_id = ?",
      [id, req.session.userId]
    );

    if (!meal) return res.redirect("/meals");

    res.render("editMeal", { meal });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading meal");
  }
});

// Save edit
router.post("/edit/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;
  const {
    date,
    meal_type,
    food,
    calories,
    protein_g,
    carbs_g,
    fats_g,
    notes,
  } = req.body;

  try {
    await pool.query(
      `UPDATE meals
       SET date = ?, meal_type = ?, food = ?, calories = ?, protein_g = ?, carbs_g = ?, fats_g = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [
        date,
        meal_type,
        food,
        calories || null,
        protein_g || null,
        carbs_g || null,
        fats_g || null,
        notes || null,
        id,
        req.session.userId,
      ]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged");

    res.redirect("/meals");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating meal");
  }
});

// Delete
router.post("/delete/:id", isLoggedIn, async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      "DELETE FROM meals WHERE id = ? AND user_id = ?",
      [id, req.session.userId]
    );

    const io = req.app.get("io");
    if (io) io.emit("dataChanged");

    res.redirect("/meals");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting meal");
  }
});

module.exports = router;
