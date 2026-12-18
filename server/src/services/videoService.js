
const ffmpeg = require("ffmpeg-static");
const ffprobe = require("ffprobe-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");

const execFileAsync = promisify(execFile);

const uploadsDir = path.join(__dirname, "../../uploads");
const thumbnailDir = path.join(uploadsDir, "thumbnails");

// Extract video metadata
async function getVideoMetadata(videoPath) {
  const { stdout } = await execFileAsync(ffprobe.path, [
    "-v", "error",
    "-show_entries",
    "format=duration,size,format_name:stream=codec_type,codec_name,width,height,r_frame_rate",
    "-of", "json",
    videoPath
  ]);

  const data = JSON.parse(stdout);

  const videoStream = data.streams.find(
    (stream) => stream.codec_type === "video"
  );

  const audioStream = data.streams.find(
    (stream) => stream.codec_type === "audio"
  );

  return {
    duration: Number(data.format.duration),
    durationFormatted: formatDuration(
      Number(data.format.duration)
    ),
    size: Number(data.format.size),
    format: data.format.format_name,
    width: videoStream?.width || null,
    height: videoStream?.height || null,
    resolution: videoStream
      ? `${videoStream.width}x${videoStream.height}`
      : null,
    videoCodec: videoStream?.codec_name || null,
    audioCodec: audioStream?.codec_name || null,
    frameRate: videoStream?.r_frame_rate || null,
    hasAudio: Boolean(audioStream),
  };
}

// Format seconds into HH:MM:SS
function formatDuration(seconds) {
  const total = Math.floor(seconds || 0);

  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

// Generate video thumbnail
async function generateThumbnail(videoPath, videoId) {
  await fs.promises.mkdir(thumbnailDir, {
    recursive: true,
  });

  const thumbnailName = `${videoId}.jpg`;

  const thumbnailPath = path.join(
    thumbnailDir,
    thumbnailName
  );

  await execFileAsync(ffmpeg, [
    "-y",
    "-ss", "1",
    "-i", videoPath,
    "-frames:v", "1",
    "-q:v", "2",
    thumbnailPath,
  ]);

  return `/uploads/thumbnails/${thumbnailName}`;
}

module.exports = {
  getVideoMetadata,
  generateThumbnail,
};
