const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const Joi = require("joi");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(helmet());

// Serve static secure CSS & assets
app.use("/secure", express.static(path.join(__dirname, "secure-version/public")));

// ------------------------------
// Rate Limiter
// ------------------------------
app.use(
  rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
  })
);

// ------------------------------
// Database
// ------------------------------
const db = new sqlite3.Database(":memory:");

db.run(`
  CREATE TABLE users (
    username TEXT UNIQUE,
    password TEXT
  )
`);

// ------------------------------
// Validation
// ------------------------------
const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(20).required(),
  password: Joi.string().min(6).required(),
});

// ------------------------------
// PAGE ROUTES
// ------------------------------
app.get("/secure/register", (req, res) => {
  res.sendFile(path.join(__dirname, "secure-version/views/register.html"));
});

app.get("/secure/login", (req, res) => {
  res.sendFile(path.join(__dirname, "secure-version/views/login.html"));
});

app.get("/secure/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "secure-version/views/dashboard.html"));
});

// ------------------------------
// SECURE REGISTER
// ------------------------------
app.post("/secure/register", async (req, res) => {
  const { error } = registerSchema.validate(req.body);
  if (error) return res.send(`<h2>${error.details[0].message}</h2>`);

  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  db.run(
    `INSERT INTO users (username, password) VALUES (?, ?)`,
    [username, hashed],
    (err) => {
      if (err) return res.send("<h2>User already exists</h2>");
      res.sendFile(path.join(__dirname, "secure-version/views/register-success.html"));
    }
  );
});

// ------------------------------
// SECURE LOGIN
// ------------------------------
app.post("/secure/login", async (req, res) => {
  const { username, password } = req.body;

  db.get(
    `SELECT * FROM users WHERE username = ?`,
    [username],
    async (err, user) => {
      if (!user) return res.send("<h2>User Not Found</h2>");

      const valid = await bcrypt.compare(password, user.password);

      if (!valid) return res.send("<h2>Invalid Credentials</h2>");

      return res.sendFile(path.join(__dirname, "secure-version/views/login-success.html"));
    }
  );
});

// ------------------------------
// SERVER START
// ------------------------------
app.listen(3000, () =>
  console.log("Secure-only app running at http://localhost:3000/secure/login")
);