const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();

// ---------- MySQL (Practical 7) ----------
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "awt_lab",
  port: process.env.DB_PORT || 3306,
  connectionLimit: 3 // free database allows only a few connections
});

async function initDb() {
  await pool.query(`CREATE TABLE IF NOT EXISTS todo_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(30) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS todos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    done TINYINT(1) NOT NULL DEFAULT 0)`);
  // purani table me done column add karo (agar pehle se nahi hai)
  try {
    await pool.query("ALTER TABLE todos ADD COLUMN done TINYINT(1) NOT NULL DEFAULT 0");
  } catch (err) {
    if (err.code !== "ER_DUP_FIELDNAME") throw err;
  }
}

// ---------- middleware (Practical 8) ----------
app.use(express.json());
app.use(cookieParser());
app.use(session({
  name: "todo.sid",
  secret: process.env.SESSION_SECRET || "local-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 30 * 60 * 1000 } // 30 minutes
}));
app.use(express.static(path.join(__dirname, "../frontend"))); // for local run

function requireLogin(req, res, next) {
  if (req.session.user) return next();
  res.status(401).json({ error: "Please login first." });
}

// ---------- register, login, logout ----------
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username || "") || !password || password.length < 6)
    return res.status(400).json({ error: "Username: 3-30 letters/digits. Password: minimum 6." });
  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO todo_users (username, password_hash) VALUES (?,?)", [username, hash]);
    res.status(201).json({ message: "Registered. Now login." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ error: "Username already taken." });
    throw err;
  }
});

app.post("/api/login", async (req, res) => {
  const { username, password, remember } = req.body;
  const [rows] = await pool.query("SELECT * FROM todo_users WHERE username = ?", [username || ""]);
  if (rows.length === 0 || !(await bcrypt.compare(password || "", rows[0].password_hash)))
    return res.status(401).json({ error: "Invalid username or password." });

  req.session.regenerate(err => { // new session id after login
    if (err) return res.status(500).json({ error: "Session error." });
    req.session.user = { id: rows[0].id, username: rows[0].username };
    if (remember) res.cookie("remember_user", rows[0].username, { maxAge: 7 * 24 * 3600 * 1000, httpOnly: true });
    else res.clearCookie("remember_user");
    res.json({ message: "Login successful." });
  });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("todo.sid");
    res.json({ message: "Logged out." });
  });
});

// who is logged in + remembered username
app.get("/api/me", (req, res) => {
  res.json({ user: req.session.user || null, remembered: req.cookies.remember_user || "" });
});

// ---------- To-do CRUD (REST API, Practical 9) ----------
app.get("/api/todos", requireLogin, async (req, res) => {
  const [rows] = await pool.query("SELECT id, title, done FROM todos WHERE user_id = ? ORDER BY id", [req.session.user.id]);
  res.json(rows);
});

app.post("/api/todos", requireLogin, async (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title || title.length > 200) return res.status(400).json({ error: "Task must be 1-200 characters." });
  await pool.query("INSERT INTO todos (user_id, title) VALUES (?,?)", [req.session.user.id, title]);
  res.status(201).json({ message: "Task added." });
});

app.put("/api/todos/:id", requireLogin, async (req, res) => {
  const fields = [], values = [];
  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title || title.length > 200) return res.status(400).json({ error: "Task must be 1-200 characters." });
    fields.push("title = ?"); values.push(title);
  }
  if (req.body.done !== undefined) {
    fields.push("done = ?"); values.push(req.body.done ? 1 : 0);
  }
  if (fields.length === 0) return res.status(400).json({ error: "Nothing to update." });
  const [result] = await pool.query(`UPDATE todos SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`,
    [...values, req.params.id, req.session.user.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Task not found." });
  res.json({ message: "Task updated." });
});

app.delete("/api/todos/:id", requireLogin, async (req, res) => {
  await pool.query("DELETE FROM todos WHERE id = ? AND user_id = ?", [req.params.id, req.session.user.id]);
  res.status(204).end();
});

// any unexpected error
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Server error." });
});

const PORT = process.env.PORT || 3000;
initDb()
  .then(() => app.listen(PORT, () => console.log("Server running at http://localhost:" + PORT)))
  .catch(err => console.error("Database connection failed:", err.message));
