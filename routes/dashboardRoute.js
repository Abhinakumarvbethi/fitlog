const express = require("express");
const router = express.Router();
const db = require("../config/db");

function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login");
}

router.get("/dashboard", isLoggedIn, (req, res) => {
  const userId = req.session.userId;

  const q1 = "SELECT COUNT(*) AS totalWorkouts FROM workouts WHERE user_id=?";
  const q2 = "SELECT SUM(duration) AS totalMinutes FROM workouts WHERE user_id=?";
  const q3 = "SELECT SUM(calories) AS totalCalories FROM meals WHERE user_id=?";

  db.query(q1, [userId], (e1, w) => {
    db.query(q2, [userId], (e2, t) => {
      db.query(q3, [userId], (e3, m) => {
        res.render("dashboard", {
          totalWorkouts: w[0].totalWorkouts || 0,
          totalMinutes: t[0].totalMinutes || 0,
          totalCalories: m[0].totalCalories || 0
        });
      });
    });
  });
});

module.exports = router;
