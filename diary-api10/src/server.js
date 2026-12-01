import "dotenv/config";
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME || "diary_app10",
  dateStrings: true,
  charset: "utf8mb4",
});

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) {
  throw new Error("JWT_SECRET belum dikonfigurasi minimal 32 karakter di .env");
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "64kb" }));

app.get("/health", async (req, res) => {
  await db.query("SELECT 1");
  res.json({ status: "ok" });
});

function credentials(body) {
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = body.password;
  return { email, password };
}

function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token diperlukan" });
  }

  try {
    const payload = jwt.verify(header.slice(7), secret, { algorithms: ["HS256"] });
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id < 1) throw new Error();
    req.userId = id;
  } catch {
    return res.status(401).json({ message: "Token tidak valid/expired" });
  }

  next();
}

app.post("/api/auth/register", async (req, res) => {
  const { email, password } = credentials(req.body ?? {});
  const name = String(req.body?.name ?? "").trim();

  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({ message: "Input tidak valid" });
  }

  const hash = await bcrypt.hash(password, 12);
  try {
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }
    throw error;
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = credentials(req.body ?? {});
  if (typeof password !== "string" || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(401).json({ message: "Login gagal" });
  }

  const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: "Email/password salah" });
  }

  const token = jwt.sign({ sub: String(user.id) }, secret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  const [rows] = await db.execute(
    "SELECT id, name, email FROM users WHERE id = ?",
    [req.userId]
  );
  if (!rows[0]) return res.status(401).json({ message: "Akun tidak ada" });
  res.json(rows[0]);
});

function diaryInput(body = {}) {
  const title = String(body.title ?? "").trim();
  const date = String(body.diary_date ?? "");
  const text = String(body.body ?? "").trim();
  const mood = String(body.mood ?? "");
  const parsed = new Date(date + "T00:00:00Z");

  if (
    !title ||
    title.length > 150 ||
    !text ||
    text.length > 15000 ||
    mood.length > 20 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }

  return [title, date, text, mood];
}

async function findDiary(id, userId) {
  const [rows] = await db.execute(
    "SELECT * FROM diaries WHERE id=? AND user_id=?",
    [id, userId]
  );
  return rows[0];
}

app.get("/api/diaries", requireAuth, async (req, res) => {
  const [rows] = await db.execute(
    "SELECT * FROM diaries WHERE user_id=? ORDER BY id DESC",
    [req.userId]
  );
  res.json(rows);
});

app.get("/api/diaries/:id", requireAuth, async (req, res) => {
  const row = await findDiary(req.params.id, req.userId);
  if (!row) return res.status(404).json({ message: "Diary tidak ada" });
  res.json(row);
});

app.post("/api/diaries", requireAuth, async (req, res) => {
  const data = diaryInput(req.body);
  if (!data) return res.status(400).json({ message: "Data tidak valid" });

  const [result] = await db.execute(
    "INSERT INTO diaries (user_id, title, diary_date, body, mood) VALUES (?, ?, ?, ?, ?)",
    [req.userId, ...data]
  );
  res.status(201).json(await findDiary(result.insertId, req.userId));
});

app.put("/api/diaries/:id", requireAuth, async (req, res) => {
  const data = diaryInput(req.body);
  if (!data) return res.status(400).json({ message: "Data tidak valid" });

  const [result] = await db.execute(
    "UPDATE diaries SET title=?, diary_date=?, body=?, mood=? WHERE id=? AND user_id=?",
    [...data, req.params.id, req.userId]
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }
  res.json(await findDiary(req.params.id, req.userId));
});

app.delete("/api/diaries/:id", requireAuth, async (req, res) => {
  const [result] = await db.execute(
    "DELETE FROM diaries WHERE id=? AND user_id=?",
    [req.params.id, req.userId]
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }
  res.json({ message: "Diary dihapus" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status === 400 ? 400 : 500).json({ message: "Request gagal" });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`Diary API 10 aktif di port ${port}`);
});