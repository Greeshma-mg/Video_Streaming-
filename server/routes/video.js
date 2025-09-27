import express from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";

const router = express.Router();
const SECRET = process.env.KEY_SECRET || "supersecretkey";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MEDIA_PATH = path.join(__dirname, "../player");
console.log("MEDIA_PATH =", MEDIA_PATH);

function generateVideoToken(userId = 1, videoId, expiresIn = "10m") {
  return jwt.sign({ userId, videoId }, SECRET, { expiresIn });
}

function verifyVideoToken(token, videoId) {
  try {
    const payload = jwt.verify(token, SECRET);
    return payload.videoId === videoId;
  } catch {
    return false;
  }
}

router.get("/:videoId", (req, res) => {
  const { videoId } = req.params;
  const videoPath = path.join(MEDIA_PATH, videoId);

  if (!fs.existsSync(videoPath)) {
    return res.status(404).json({ error: "Video not found" });
  }

  const token = generateVideoToken(1, videoId, "10m");
  res.json({
    id: videoId,
    title: videoId,
    playlist: `http://localhost:4000/api/video/${videoId}/playlist.m3u8?token=${token}`,
    token,
  });
});

router.get("/:videoId/key", (req, res) => {
  const { videoId } = req.params;
  const { token } = req.query;

  const keyPath = path.join(MEDIA_PATH, videoId, "enc.key");

  console.log("Serving key request");
  console.log("Video ID:", videoId);
  console.log("Token:", token);
  console.log("Resolved key path:", keyPath);
  console.log("Key exists?", fs.existsSync(keyPath));

  if (!verifyVideoToken(token, videoId)) {
    console.log("Invalid token");
    return res.status(401).send("Unauthorized");
  }

  if (!fs.existsSync(keyPath)) {
    console.log("Key not found at path");
    return res.status(404).send("Key not found");
  }

  res.setHeader("Content-Type", "application/octet-stream");
  res.sendFile(keyPath);
});

router.get("/:videoId/playlist.m3u8", (req, res) => {
  try {
    const { videoId } = req.params;
    const { token } = req.query;

    if (!verifyVideoToken(token, videoId)) {
      return res.status(401).send("Unauthorized: Invalid token");
    }

    const playlistPath = path.join(MEDIA_PATH, videoId, "output.m3u8");
    if (!fs.existsSync(playlistPath)) return res.status(404).send("Playlist not found");

    let playlist = fs.readFileSync(playlistPath, "utf-8");

    const ivMatch = playlist.match(/IV=0x[0-9A-F]+/);
    const iv = ivMatch ? ivMatch[0].replace("IV=0x", "") : "";

    playlist = playlist.replace(
      /^#EXT-X-KEY:.*$/m,
      `#EXT-X-KEY:METHOD=AES-128,URI="http://localhost:4000/api/video/${videoId}/key?token=${token}",IV=0x${iv}`
    );

    playlist = playlist.replace(/^(.+\.ts)$/gm, `http://localhost:4000/api/video/${videoId}/$1?token=${token}`);

    res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    res.send(playlist);
  } catch (err) {
    console.error("Playlist generation error:", err);
    res.status(500).send("Internal Server Error");
  }
});

router.get("/:videoId/:segment", (req, res) => {
  const { videoId, segment } = req.params;
  const { token } = req.query;

  const segmentPath = path.join(MEDIA_PATH, videoId, segment);
  console.log("Serving segment:", segment, "for video:", videoId, "Token:", token);
  console.log("Segment path:", segmentPath);
  console.log("Segment exists?", fs.existsSync(segmentPath));

  if (!verifyVideoToken(token, videoId)) {
    console.log("Invalid token for segment");
    return res.status(401).send("Unauthorized");
  }

  if (!fs.existsSync(segmentPath)) {
    console.log("Segment not found at path");
    return res.status(404).send("Segment not found");
  }

  res.setHeader("Content-Type", "video/mp2t");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Access-Control-Allow-Origin", "*");

  res.sendFile(segmentPath, (err) => {
    if (err) console.log("Error sending segment:", err);
    else console.log("Segment sent successfully");
  });
});

export default router;
