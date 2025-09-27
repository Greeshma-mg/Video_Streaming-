import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import fs from "fs/promises";
import path from "path";

const router = express.Router();
router.use(cookieParser());

const SECRET = process.env.KEY_SECRET || "supersecretkey";
const USERS_FILE = path.join(process.cwd(), "users.json");

async function getUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveUsers(users) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const users = await getUsers();
  if (users.find(u => u.email === email)) return res.status(400).json({ error: "User exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: users.length + 1, email, password: hashedPassword };
  users.push(newUser);
  await saveUsers(users);
  res.status(201).json({ message: "User registered", user: { id: newUser.id, email } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const users = await getUsers();
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: "1h" });
  res.json({ user: { id: user.id, email }, token });
});

export default router;
