import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import keysRoutes from "./routes/keys.js";
import signRoutes from "./routes/sign.js";
import authRoutes from "./routes/auth.js";
import videoRoutes from "./routes/video.js";
import analyticsRoutes from "./routes/analytics.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());


app.use("/api/sign", signRoutes);          
app.use("/api/auth", authRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/keys", keysRoutes);

app.use("/media", (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*"); 
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});
app.use("/media", express.static(path.join(__dirname, "player"))); 

const HOST_IP = "localhost"; 

app.listen(4000, "0.0.0.0", () => 
  console.log(`Server running on http://${HOST_IP}:4000`)
);
