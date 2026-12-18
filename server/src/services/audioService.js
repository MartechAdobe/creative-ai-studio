
const ffmpeg = require("ffmpeg-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");

const execFileAsync = promisify(execFile);

const audioDir = path.join(__dirname, "../../uploads/audio");

async function extractAudio(videoPath, videoId) {
  await fs.promises.mkdir(audioDir, { recursive: true });

  const audioFilename = `${videoId}.mp3`;
  const audioPath = path.join(audioDir, audioFilename);

  await execFileAsync(ffmpeg, [
    "-y",
    "-i", videoPath,
    "-vn",
    "-acodec", "libmp3lame",
    "-b:a", "128k",
    audioPath,
  ]);

  return {
    filename: audioFilename,
    path: audioPath,
    url: `/uploads/audio/${audioFilename}`,
  };
}

module.exports = { extractAudio };
