const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

// Create DB in memory (for demo)
const insecureDB = new sqlite3.Database(":memory:");

// Create table
insecureDB.run("CREATE TABLE users (username TEXT, password TEXT)");

// --------------------- ROUTES ------------------------

// INSECURE REGISTER
app.post("/insecure/register", (req, res) => {
  const { username, password } = req.body;

  insecureDB.prepare("INSERT INTO users (username, password) VALUES (?, ?)")
    .run(username, password);

  return res.sendFile(path.join(__dirname, "insecure-version/views/register-success.html"));
});

// INSECURE LOGIN
app.post("/insecure/login", (req, res) => {
  const { username, password } = req.body;

  insecureDB.get(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, row) => {
      if (row) {
        res.send("<h2>Insecure Login Successful</h2>");
      } else {
        res.send("<h2>Invalid Credentials</h2>");
      }
    }
  );
});

// TEST HOME PAGE
app.get("/", (req, res) => {
  res.send(`
    <h1>Insecure Demo</h1>

    <form method='POST' action='/insecure/register'>
      <input name='username' placeholder='username'/>
      <input name='password' placeholder='password' type='password'/>
      <button>Register</button>
    </form>

    <br><br>

    <form method='POST' action='/insecure/login'>
      <input name='username' placeholder='username'/>
      <input name='password' placeholder='password' type='password'/>
      <button>Login</button>
    </form>
  `);
});

// START SERVER
app.listen(5000, () =>
  console.log("Insecure app running on: http://localhost:5000")
);