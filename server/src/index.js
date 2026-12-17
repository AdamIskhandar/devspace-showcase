import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import multer from "multer";
import projects from "./routes/projects.js";
import users from "./routes/users.js";
import admin from "./routes/admin.js";
import { UPLOAD_DIR } from "./lib/upload.js";

for (const key of ["MONGODB_URI", "JWT_SECRET", "ADMIN_PASSWORD"]) {
  if (!process.env[key]) {
    console.error(`❌ ${key} belum diset dalam .env`);
    process.exit(1);
  }
}

const app = express();
app.set("trust proxy", 1); // perlu bila di belakang Render/Railway untuk rate limit
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true }));
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/projects", projects);
app.use("/api/users", users);
app.use("/api/admin", admin);

app.use((_req, res) => res.status(404).json({ error: "Route tidak wujud" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "Gambar mesti bawah 5 MB" : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err?.message?.startsWith("Hanya gambar")) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Ralat server" });
});

const port = process.env.PORT || 4000;
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(port, () => console.log(`🚀 API ready at http://localhost:${port}`));
  })
  .catch((err) => {
    console.error("❌ Gagal sambung MongoDB:", err.message);
    process.exit(1);
  });
