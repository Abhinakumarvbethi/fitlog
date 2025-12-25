const express = require("express");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const workoutRoute = require("./routes/workoutRoute");
const mealRoute = require("./routes/mealRoute");
const progressRoute = require("./routes/progressRoute");

const app = express();
const PORT = process.env.PORT || 3005;

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "fitlogsecret",
    resave: false,
    saveUninitialized: false,
  })
);

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Make userId available to EJS
app.use((req, res, next) => {
  res.locals.userId = req.session.userId || null;
  next();
});

// Routes
app.use("/", authRoutes);
app.use("/workouts", workoutRoute);
app.use("/meals", mealRoute);
app.use("/progress", progressRoute);

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
