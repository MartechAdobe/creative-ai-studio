
const ffmpeg = require("ffmpeg-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");

const execFileAsync = promisify(execFile);

const generatedDir = path.join(
  __dirname,
  "../../uploads/clips/generated"
);

async function generateVideoClips(videoPath, videoId, clips) {
  await fs.promises.mkdir(generatedDir, { recursive: true });

  const generatedClips = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];

    const startTime = Number(clip.startTime);
    const endTime = Number(clip.endTime);
    const duration = endTime - startTime;

    if (
      !Number.isFinite(startTime) ||
      !Number.isFinite(endTime) ||
      startTime < 0 ||
      duration <= 0
    ) {
      throw new Error(`Invalid timestamps for clip ${i + 1}`);
    }

    const filename =
      `${videoId}-clip-${String(i + 1).padStart(2, "0")}.mp4`;

    const outputPath = path.join(generatedDir, filename);

    await execFileAsync(ffmpeg, [
      "-y",
      "-ss", String(startTime),
      "-i", videoPath,
      "-t", String(duration),
      "-map", "0:v:0",
      "-map", "0:a?",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "23",
      "-c:a", "aac",
      "-b:a", "128k",
      "-movflags", "+faststart",
      outputPath,
    ]);

    generatedClips.push({
      id: `${videoId}-clip-${i + 1}`,
      title: clip.title,
      filename,
      startTime,
      endTime,
      duration,
      url: `/uploads/clips/generated/${filename}`,
      thumbnail: null,
      hook: clip.hook,
      description: clip.description,
      score: clip.score,
      platforms: clip.platforms,
    });
  }

  return generatedClips;
}

module.exports = { generateVideoClips };
