import express from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();
const SECRET = process.env.JWT_SECRET || "supersecretkey"; // ✅ same secret as requireAuth

router.get("/:videoId", requireAuth, (req, res) => {
  const { videoId } = req.params;
  const userId = req.user.userId; // comes from requireAuth

  // short-lived token (e.g. 60s)
  const token = jwt.sign({ videoId, userId }, SECRET, { expiresIn: "60s" });

  res.json({ token });
});

export default router;
