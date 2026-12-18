
const express = require("express");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const router = express.Router();

// Video storage directory
const videoUploadDir = path.join(
  __dirname,
  "../../uploads/videos"
);

// Create directory if it doesn't exist
fs.mkdirSync(videoUploadDir, { recursive: true });

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, videoUploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;

    cb(null, uniqueName);
  },
});

// Configure upload
const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed."));
    }
  },
});

// Upload API
router.post("/", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a video.",
    });
  }

  res.status(201).json({
    success: true,
    message: "Video uploaded successfully!",
    video: {
      id: path.parse(req.file.filename).name,
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      url: `/uploads/videos/${req.file.filename}`,
    },
  });
});

module.exports = router;
