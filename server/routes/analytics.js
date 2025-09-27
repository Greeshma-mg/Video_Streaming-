import express from "express";
const router = express.Router();

const analytics = [];

router.post("/", (req, res) => {
  const { videoId, event, userEmail, timestamp } = req.body;
  if (!videoId || !event || !userEmail) return res.status(400).json({ error: "Missing fields" });

  analytics.push({ videoId, event, userEmail, timestamp: timestamp || new Date() });
  console.log("Analytics logged:", { videoId, event, userEmail, timestamp });
  res.json({ message: "Event logged" });
});

router.get("/", (req, res) => {
  res.json(analytics);
});

export default router;
