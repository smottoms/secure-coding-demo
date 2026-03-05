// db.js
const Database = require("better-sqlite3");

// Insecure DB (plain passwords)
const insecureDB = new Database("./database/insecure.db");

// Secure DB (hashed passwords)
const secureDB = new Database("./database/secure.db");

// Create tables if not exists
insecureDB.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )
`).run();

secureDB.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )
`).run();

module.exports = { insecureDB, secureDB };