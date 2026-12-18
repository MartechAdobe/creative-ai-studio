
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const uploadRoutes = require("./routes/upload");

const videoRoutes = require("./routes/video");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174"
  ]
}));

app.use(express.json());

// Video upload API
app.use("/api/upload", uploadRoutes);
app.use("/api/videos", videoRoutes);

// Serve uploaded videos
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);





// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Creative AI Studio API is running"
  });
});

// Upload error handling
app.use((err, req, res, next) => {
  if (err instanceof require("multer").MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE"
        ? "Video must be smaller than 500 MB."
        : err.message
    });
  }

  res.status(400).json({
    success: false,
    message: err.message || "Something went wrong."
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
