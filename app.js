// ------------------------------
// IMPORTS
// ------------------------------
const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const Joi = require("joi");
const { insecureDB, secureDB } = require("./db");

const app = express();
app.use(express.urlencoded({ extended: true }));

// ------------------------------
// STATIC FILES
// ------------------------------
app.use("/insecure", express.static(path.join(__dirname, "insecure-version/public")));
app.use("/secure", express.static(path.join(__dirname, "secure-version/public")));
app.use("/", express.static(__dirname));

// ------------------------------
// PAGE ROUTES
// ------------------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "toggle.html"));
});

// INSECURE PAGES
app.get("/insecure/home", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/home.html"))
);
app.get("/insecure/register", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/register.html"))
);
app.get("/insecure/login", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/login.html"))
);
app.get("/insecure/dashboard", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/dashboard.html"))
);

// INSECURE SUCCESS PAGES
app.get("/insecure/register-success", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/register-success.html"))
);

app.get("/insecure/login-success", (req, res) =>
  res.sendFile(path.join(__dirname, "insecure-version/views/login-success.html"))
);

// SECURE PAGES
app.get("/secure/home", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/home.html"))
);
app.get("/secure/register", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/register.html"))
);
app.get("/secure/login", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/login.html"))
);
app.get("/secure/dashboard", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/dashboard.html"))
);

// SECURE SUCCESS PAGES
app.get("/secure/register-success", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/register-success.html"))
);

app.get("/secure/login-success", (req, res) =>
  res.sendFile(path.join(__dirname, "secure-version/views/login-success.html"))
);

// ------------------------------
// INSECURE AUTH
// ------------------------------
app.post("/insecure/register", (req, res) => {
  const { username, password } = req.body;

  insecureDB
    .prepare("INSERT INTO users (username, password) VALUES (?, ?)")
    .run(username, password);

  return res.redirect("/insecure/register-success");
});

app.post("/insecure/login", (req, res) => {
  const { username, password } = req.body;

  const user = insecureDB
    .prepare("SELECT * FROM users WHERE username = ? AND password = ?")
    .get(username, password);

  if (user) return res.redirect("/insecure/login-success");
  else return res.send("<h2>Invalid Credentials</h2>");
});

// ------------------------------
// SECURE AUTH
// ------------------------------
const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(20).required(),
  password: Joi.string().min(6).required(),
});

// SECURE REGISTER
app.post("/secure/register", async (req, res) => {
  const { error } = registerSchema.validate(req.body);
  if (error) return res.send(`<h2>${error.details[0].message}</h2>`);

  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  try {
    secureDB
      .prepare("INSERT INTO users (username, password) VALUES (?, ?)")
      .run(username, hashed);

    return res.redirect("/secure/register-success");
  } catch (err) {
    return res.send("<h2>User already exists</h2>");
  }
});

// SECURE LOGIN
app.post("/secure/login", async (req, res) => {
  const { username, password } = req.body;

  const user = secureDB
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);

  if (!user) return res.send("<h2>User Not Found</h2>");

  const valid = await bcrypt.compare(password, user.password);

  if (!valid) return res.send("<h2>Invalid Credentials</h2>");

  return res.redirect("/secure/login-success");
});

// ------------------------------
// START SERVER
// ------------------------------
app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});