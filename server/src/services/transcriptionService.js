
const OpenAI = require("openai");
const fs = require("fs");

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

async function transcribeAudio(audioPath) {
  if (!fs.existsSync(audioPath)) {
    throw new Error("Audio file not found.");
  }

  try {
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: "whisper-large-v3-turbo",
      response_format: "verbose_json",
      timestamp_granularities: ["segment", "word"],
    });

    return {
      text: transcription.text,
      language: transcription.language,
      duration: transcription.duration,
      segments: transcription.segments || [],
      words: transcription.words || [],
    };
  } catch (error) {
    console.error("Groq transcription error:", {
      status: error.status,
      code: error.code,
      message: error.message,
    });

    if (error.status === 429) {
      const retryAfter = error.headers?.get("retry-after");

      const rateLimitError = new Error(
        `Groq transcription limit reached. Please try again ${
          retryAfter ? `after ${retryAfter} seconds` : "later"
        }.`
      );

      rateLimitError.status = 429;
      rateLimitError.retryAfter = retryAfter;
      throw rateLimitError;
    }

    throw error;
  }
}

module.exports = { transcribeAudio };
