const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const ALLOWED = [".mp4", ".mov", ".webm", ".m4v", ".avi", ".mkv"];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "..", "uploads", "videos")),
  // Random names so practice videos can't be guessed from the URL
  filename: (_req, file, cb) =>
    cb(null, crypto.randomBytes(16).toString("hex") + path.extname(file.originalname).toLowerCase()),
});

const fileFilter = (_req, file, cb) => {
  const ok = file.mimetype.startsWith("video/") && ALLOWED.includes(path.extname(file.originalname).toLowerCase());
  cb(ok ? null : new Error("Please upload a video file (mp4, mov or webm)"), ok);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: (Number(process.env.MAX_VIDEO_MB) || 80) * 1024 * 1024 },
});
