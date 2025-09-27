import jwt from "jsonwebtoken";

const SECRET = process.env.KEY_SECRET || "supersecretkey";

export function verifyKeyToken(token, videoId) {
  if (!token) return false;
  try {
    const payload = jwt.verify(token, SECRET);
    return payload.videoId === videoId;
  } catch (err) {
    console.error("Token verification failed:", err.message);
    return false;
  }
}

export function generateKeyToken(userId, videoId, expiresIn = "60s") {
  return jwt.sign({ userId, videoId }, SECRET, { expiresIn });
}
