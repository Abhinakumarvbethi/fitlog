const express = require("express");
const router = express.Router();
const db = require("../config/db");

function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.redirect("/login");
}

router.get("/", isLoggedIn, (req, res) => {
  const userId = req.session.userId;

  const query = `
    SELECT weight, date 
    FROM progress 
    WHERE user_id = ?
    ORDER BY date ASC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.render("progress", { labels: [], data: [] });
    }

    const labels = results.map(r => r.date.toISOString().slice(0, 10));
    const data = results.map(r => r.weight);

    res.render("progress", { labels, data });
  });
});

router.post("/", isLoggedIn, (req, res) => {
  const { weight, date } = req.body;
  const userId = req.session.userId;

  db.query(
    "INSERT INTO progress (user_id, weight, date) VALUES (?, ?, ?)",
    [userId, weight, date],
    () => res.redirect("/progress")
  );
});

module.exports = router;
