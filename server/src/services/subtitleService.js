
const ffmpeg = require("ffmpeg-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");

const execFileAsync = promisify(execFile);

const uploadsDir = path.join(__dirname, "../../uploads");
const verticalDir = path.join(uploadsDir, "clips/vertical");
const subtitleDir = path.join(uploadsDir, "clips/subtitles");
const outputDir = path.join(uploadsDir, "clips/subtitled");

function assTime(seconds) {
  const total = Math.max(0, seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = Math.floor(total % 60);
  const centiseconds = Math.floor((total % 1) * 100);

  return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

function escapeAssText(text) {
  return String(text || "")
    .replace(/[{}]/g, "")
    .replace(/\n/g, " ")
    .trim();
}

// Group words into short, readable captions.
function groupWords(words) {
  const groups = [];

  let currentGroup = [];
  let currentLength = 0;

  for (const word of words) {
    const text = escapeAssText(word.word);
    const wordLength = text.length;

    const exceedsLength = currentLength + wordLength + 1 > 20;
    const exceedsWordCount = currentGroup.length >= 3;

    if (
      currentGroup.length > 0 &&
      (exceedsLength || exceedsWordCount)
    ) {
      groups.push(currentGroup);
      currentGroup = [];
      currentLength = 0;
    }

    currentGroup.push(word);
    currentLength += wordLength + 1;
  }

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

function buildAssSubtitle(words, clipStart, clipEnd) {
  const selectedWords = words
    .filter((word) => {
      return (
        Number(word.end) > clipStart &&
        Number(word.start) < clipEnd
      );
    })
    .sort((a, b) => Number(a.start) - Number(b.start));

  if (!selectedWords.length) {
    throw new Error("No timestamped words found for this clip.");
  }

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Highlight,Arial,48,&H0000D7FF,&H00FFFFFF,&H00000000,&H80000000,-1,0,1,3,2,2,140,140,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = [];
  const groups = groupWords(selectedWords);

  for (const group of groups) {
    const eventStart = Math.max(
      0,
      Number(group[0].start) - clipStart
    );

    const eventEnd = Math.min(
      clipEnd - clipStart,
      Number(group[group.length - 1].end) - clipStart
    );

    if (eventEnd <= eventStart) continue;

    const karaokeText = group.map((word) => {
      const wordStart = Math.max(
        clipStart,
        Number(word.start)
      );

      const wordEnd = Math.min(
        clipEnd,
        Number(word.end)
      );

      const duration = Math.max(
        1,
        Math.round((wordEnd - wordStart) * 100)
      );

      return `{\\kf${duration}}${escapeAssText(word.word)}`;
    }).join(" ");

    events.push(
      `Dialogue: 0,${assTime(eventStart)},${assTime(eventEnd)},Highlight,,0,0,0,,${karaokeText}`
    );
  }

  return header + events.join("\n") + "\n";
}

async function generateSubtitledClips(videoId, clips, words) {
  await fs.promises.mkdir(subtitleDir, { recursive: true });
  await fs.promises.mkdir(outputDir, { recursive: true });

  const results = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const clipNumber = String(i + 1).padStart(2, "0");

    const inputFilename =
      `${videoId}-clip-${clipNumber}-vertical.mp4`;

    const inputPath = path.join(verticalDir, inputFilename);

    if (!fs.existsSync(inputPath)) {
      throw new Error(`Vertical clip not found: ${inputFilename}`);
    }

    const subtitleFilename =
      `${videoId}-clip-${clipNumber}.ass`;

    const subtitlePath = path.join(subtitleDir, subtitleFilename);

    const outputFilename =
      `${videoId}-clip-${clipNumber}-subtitled.mp4`;

    const outputPath = path.join(outputDir, outputFilename);

    const assContent = buildAssSubtitle(
      words,
      Number(clip.startTime),
      Number(clip.endTime)
    );

    await fs.promises.writeFile(
      subtitlePath,
      assContent,
      "utf8"
    );

    const escapedSubtitlePath = subtitlePath
      .replace(/\\/g, "\\\\")
      .replace(/:/g, "\\:")
      .replace(/'/g, "\\'");

    await execFileAsync(ffmpeg, [
      "-y",
      "-i", inputPath,
      "-vf", `subtitles='${escapedSubtitlePath}'`,
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "23",
      "-c:a", "copy",
      "-movflags", "+faststart",
      outputPath
    ]);

    results.push({
      title: clip.title,
      filename: outputFilename,
      subtitleFile: subtitleFilename,
      url: `/uploads/clips/subtitled/${outputFilename}`,
      subtitleUrl: `/uploads/clips/subtitles/${subtitleFilename}`
    });
  }

  return results;
}

module.exports = { generateSubtitledClips };
