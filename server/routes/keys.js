import express from "express";
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();
const SECRET = process.env.KEY_SECRET || "supersecretkey";

const KEYS_DIR = path.join(process.cwd(), "player", "keys");

router.get("/", requireAuth, (req, res) => {
  const { videoId, token } = req.query;

  try {
    jwt.verify(token, SECRET);
  } catch (err) {
    return res.status(401).send("Invalid token");
  }

  const keyPath = path.join(KEYS_DIR, `${videoId}.key`);
  if (!fs.existsSync(keyPath)) return res.status(404).send("Key not found");

  res.setHeader("Content-Type", "application/octet-stream");
  fs.createReadStream(keyPath).pipe(res);
});

export default router;
