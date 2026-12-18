
const ffmpeg = require("ffmpeg-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");

const execFileAsync = promisify(execFile);

const uploadsDir = path.join(__dirname, "../../uploads");
const generatedDir = path.join(uploadsDir, "clips/generated");
const verticalDir = path.join(uploadsDir, "clips/vertical");

async function generateVerticalClips(videoId, clips) {
  await fs.promises.mkdir(verticalDir, { recursive: true });

  const results = [];

  for (let i = 0; i < clips.length; i++) {
    const clipNumber = String(i + 1).padStart(2, "0");

    const inputFilename = `${videoId}-clip-${clipNumber}.mp4`;
    const inputPath = path.join(generatedDir, inputFilename);

    const outputFilename =
      `${videoId}-clip-${clipNumber}-vertical.mp4`;

    const outputPath = path.join(verticalDir, outputFilename);

    if (!fs.existsSync(inputPath)) {
      throw new Error(`Generated clip not found: ${inputFilename}`);
    }

   
const filter = [
  "[0:v]split=2[bg][fg]",
  "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:10[bg]",
  "[fg]scale=1080:1920:force_original_aspect_ratio=decrease[fg]",
  "[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]"
].join(";");


    await execFileAsync(ffmpeg, [
      "-y",
      "-i", inputPath,
      "-filter_complex", filter,
      "-map", "[v]",
      "-map", "0:a?",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "23",
      "-c:a", "aac",
      "-b:a", "128k",
      "-movflags", "+faststart",
      outputPath
    ]);

    results.push({
      title: clips[i].title,
      filename: outputFilename,
      url: `/uploads/clips/vertical/${outputFilename}`,
      format: "9:16",
      width: 1080,
      height: 1920
    });
  }

  return results;
}

module.exports = { generateVerticalClips };
