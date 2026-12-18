
const express = require("express");
const path = require("path");
const fs = require("fs");

const {
  getVideoMetadata,
  generateThumbnail,
} = require("../services/videoService");

const { extractAudio } = require("../services/audioService");
const { transcribeAudio } = require("../services/transcriptionService");
const { analyzeClips } = require("../services/clipAnalysisService");
const { generateVideoClips } = require("../services/clipGenerationService");

const {
  generateVerticalClips,
} = require("../services/verticalVideoService");

const {
  generateSubtitledClips,
} = require("../services/subtitleService");

const router = express.Router();

// ==========================================
// 1. ANALYZE VIDEO
// ==========================================

router.post("/:filename/analyze", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);

    const videoPath = path.join(
      __dirname,
      "../../uploads/videos",
      filename
    );

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    const videoId = path.parse(filename).name;

    const metadata = await getVideoMetadata(videoPath);

    const thumbnail = await generateThumbnail(videoPath, videoId);

    return res.json({
      success: true,
      message: "Video analyzed successfully",
      video: {
        id: videoId,
        filename,
        metadata,
        thumbnail,
      },
    });
  } catch (error) {
    console.error("Video analysis error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Video analysis failed",
    });
  }
});

// ==========================================
// 2. EXTRACT AUDIO
// ==========================================

router.post("/:filename/extract-audio", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);

    const videoPath = path.join(
      __dirname,
      "../../uploads/videos",
      filename
    );

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    const videoId = path.parse(filename).name;

    const audio = await extractAudio(videoPath, videoId);

    return res.json({
      success: true,
      message: "Audio extracted successfully",
      audio,
    });
  } catch (error) {
    console.error("Audio extraction error:", error);

    return res.status(500).json({
      success: false,
      message: "Audio extraction failed",
      error: error.message,
    });
  }
});

// ==========================================
// 3. TRANSCRIBE VIDEO
// ==========================================

router.post("/:filename/transcribe", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const transcriptDir = path.join(
      __dirname,
      "../../uploads/transcripts"
    );

    await fs.promises.mkdir(transcriptDir, {
      recursive: true,
    });

    const transcriptPath = path.join(
      transcriptDir,
      `${videoId}.json`
    );

    // Reuse existing transcript if available
    if (fs.existsSync(transcriptPath)) {
      const existingTranscript = JSON.parse(
        await fs.promises.readFile(transcriptPath, "utf8")
      );

      return res.json({
        success: true,
        message: "Existing transcript loaded successfully",
        videoId,
        transcript: {
          text: existingTranscript.text,
          language: existingTranscript.language,
          duration: existingTranscript.duration,
          segments: existingTranscript.segments || [],
          words: existingTranscript.words || [],
        },
        transcriptFile: `/uploads/transcripts/${videoId}.json`,
        cached: true,
      });
    }

    const audioPath = path.join(
      __dirname,
      "../../uploads/audio",
      `${videoId}.mp3`
    );

    if (!fs.existsSync(audioPath)) {
      return res.status(404).json({
        success: false,
        message: "Audio file not found. Extract audio first.",
      });
    }

    // Call Groq only when transcript doesn't exist
    const transcript = await transcribeAudio(audioPath);

    await fs.promises.writeFile(
      transcriptPath,
      JSON.stringify(
        {
          videoId,
          createdAt: new Date().toISOString(),
          ...transcript,
        },
        null,
        2
      )
    );

    return res.json({
      success: true,
      message: "Transcription completed successfully",
      videoId,
      transcript,
      transcriptFile: `/uploads/transcripts/${videoId}.json`,
      cached: false,
    });
  } catch (error) {
    console.error("Transcription error:", error.message);

    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Transcription failed",
      retryAfter: error.retryAfter || null,
    });
  }
});

// ==========================================
// 4. AI CLIP ANALYSIS
// ==========================================

router.post("/:filename/analyze-clips", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const transcriptPath = path.join(
      __dirname,
      "../../uploads/transcripts",
      `${videoId}.json`
    );

    if (!fs.existsSync(transcriptPath)) {
      return res.status(404).json({
        success: false,
        message: "Transcript not found. Transcribe the video first.",
      });
    }

    const transcript = JSON.parse(
      await fs.promises.readFile(transcriptPath, "utf8")
    );

    const clips = await analyzeClips(transcript);

    const clipsDir = path.join(
      __dirname,
      "../../uploads/clips"
    );

    await fs.promises.mkdir(clipsDir, {
      recursive: true,
    });

    const clipsPath = path.join(
      clipsDir,
      `${videoId}.json`
    );

    await fs.promises.writeFile(
      clipsPath,
      JSON.stringify(
        {
          videoId,
          createdAt: new Date().toISOString(),
          clips,
        },
        null,
        2
      )
    );

    return res.json({
      success: true,
      message: "AI clip analysis completed successfully",
      videoId,
      totalClips: clips.length,
      clips,
      clipsFile: `/uploads/clips/${videoId}.json`,
    });
  } catch (error) {
    console.error("Clip analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "AI clip analysis failed",
      error: error.message,
    });
  }
});

// ==========================================
// 5. GENERATE VIDEO CLIPS
// ==========================================

router.post("/:filename/generate-clips", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const videoPath = path.join(
      __dirname,
      "../../uploads/videos",
      filename
    );

    const clipsPath = path.join(
      __dirname,
      "../../uploads/clips",
      `${videoId}.json`
    );

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        success: false,
        message: "Original video not found.",
      });
    }

    if (!fs.existsSync(clipsPath)) {
      return res.status(404).json({
        success: false,
        message: "Clip analysis not found. Analyze clips first.",
      });
    }

    const analysis = JSON.parse(
      await fs.promises.readFile(clipsPath, "utf8")
    );

    if (!Array.isArray(analysis.clips) || !analysis.clips.length) {
      return res.status(400).json({
        success: false,
        message: "No clips available to generate.",
      });
    }

    const generatedClips = await generateVideoClips(
      videoPath,
      videoId,
      analysis.clips
    );

    return res.json({
      success: true,
      message: "Video clips generated successfully!",
      videoId,
      totalClips: generatedClips.length,
      clips: generatedClips,
    });
  } catch (error) {
    console.error("Video clip generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Video clip generation failed",
      error: error.message,
    });
  }
});

// ==========================================
// 6. CONVERT TO VERTICAL FORMAT
// ==========================================

router.post("/:filename/format-vertical", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const clipsPath = path.join(
      __dirname,
      "../../uploads/clips",
      `${videoId}.json`
    );

    if (!fs.existsSync(clipsPath)) {
      return res.status(404).json({
        success: false,
        message: "Clip analysis not found.",
      });
    }

    const analysis = JSON.parse(
      await fs.promises.readFile(clipsPath, "utf8")
    );

    if (!Array.isArray(analysis.clips) || !analysis.clips.length) {
      return res.status(400).json({
        success: false,
        message: "No clips available.",
      });
    }

    const verticalClips = await generateVerticalClips(
      videoId,
      analysis.clips
    );

    return res.json({
      success: true,
      message: "Vertical videos generated successfully!",
      videoId,
      totalClips: verticalClips.length,
      clips: verticalClips,
    });
  } catch (error) {
    console.error("Vertical conversion error:", error);

    return res.status(500).json({
      success: false,
      message: "Vertical conversion failed",
      error: error.message,
    });
  }
});

// ==========================================
// 7. ADD HIGHLIGHTED SUBTITLES
// ==========================================

router.post("/:filename/add-subtitles", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const transcriptPath = path.join(
      __dirname,
      "../../uploads/transcripts",
      `${videoId}.json`
    );

    const clipsPath = path.join(
      __dirname,
      "../../uploads/clips",
      `${videoId}.json`
    );

    if (!fs.existsSync(transcriptPath)) {
      return res.status(404).json({
        success: false,
        message: "Transcript not found. Transcribe the video first.",
      });
    }

    if (!fs.existsSync(clipsPath)) {
      return res.status(404).json({
        success: false,
        message: "Clip analysis not found.",
      });
    }

    const transcript = JSON.parse(
      await fs.promises.readFile(transcriptPath, "utf8")
    );

    const analysis = JSON.parse(
      await fs.promises.readFile(clipsPath, "utf8")
    );

    if (!Array.isArray(transcript.words) || !transcript.words.length) {
      return res.status(400).json({
        success: false,
        message:
          "Word timestamps are missing. Re-run transcription with word timestamps enabled.",
      });
    }

    const subtitledClips = await generateSubtitledClips(
      videoId,
      analysis.clips,
      transcript.words
    );

    return res.json({
      success: true,
      message: "Highlighted subtitles generated successfully!",
      videoId,
      totalClips: subtitledClips.length,
      clips: subtitledClips,
    });
  } catch (error) {
    console.error("Subtitle generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Subtitle generation failed",
      error: error.message,
    });
  }
});

// ==========================================
// 8. GET GENERATED ASSETS
// ==========================================

router.get("/:filename/assets", async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const videoId = path.parse(filename).name;

    const clipsDir = path.join(
      __dirname,
      "../../uploads/clips"
    );

    const clipsPath = path.join(
      clipsDir,
      `${videoId}.json`
    );

    if (!fs.existsSync(clipsPath)) {
      return res.status(404).json({
        success: false,
        message: "AI clip analysis not found.",
      });
    }

    const analysis = JSON.parse(
      await fs.promises.readFile(clipsPath, "utf8")
    );

    const getVideoFiles = async (folder) => {
      const directory = path.join(clipsDir, folder);

      if (!fs.existsSync(directory)) return [];

      const files = await fs.promises.readdir(directory);

      return files
        .filter(
          (file) =>
            file.startsWith(videoId) &&
            file.endsWith(".mp4")
        )
        .sort()
        .map((file) => ({
          filename: file,
          url: `/uploads/clips/${folder}/${file}`,
        }));
    };

    const [generated, vertical, subtitled] = await Promise.all([
      getVideoFiles("generated"),
      getVideoFiles("vertical"),
      getVideoFiles("subtitled"),
    ]);

    const clips = analysis.clips.map((clip, index) => ({
      ...clip,
      generatedVideo: generated[index] || null,
      verticalVideo: vertical[index] || null,
      subtitledVideo: subtitled[index] || null,
    }));

    return res.json({
      success: true,
      videoId,
      totalClips: clips.length,
      clips,
    });
  } catch (error) {
    console.error("Asset retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve generated assets.",
      error: error.message,
    });
  }
});

module.exports = router;
