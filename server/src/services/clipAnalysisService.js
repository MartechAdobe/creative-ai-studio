
const OpenAI = require("openai");

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

async function analyzeClips(transcript) {
  if (!transcript || !Array.isArray(transcript.segments)) {
    throw new Error("Transcript segments are missing or invalid.");
  }

  if (transcript.segments.length === 0) {
    throw new Error("Transcript has no segments to analyze.");
  }

  const segments = transcript.segments.map((segment) => ({
    start: Number(segment.start),
    end: Number(segment.end),
    text: String(segment.text || ""),
  }));

  const videoDuration = Number(transcript.duration);

  const prompt = `
You are an expert short-form video editor and content strategist.

Analyze the transcript and identify 3 to 8 strong short-form video clips.

Selection guidelines:
- Prefer clips between 20 and 60 seconds.
- Find strong hooks, useful insights, stories, examples and memorable takeaways.
- Avoid repetitive or weak moments.
- Never invent dialogue or events.
- Use timestamps from the supplied transcript.
- Keep timestamps within the video duration.
- Each clip must have a clear beginning and ending.
- Score each clip from 1 to 10.
- Include a short reason explaining why the clip is valuable.

Return ONLY one valid JSON object.
Do not use Markdown or code fences.
Do not include explanations outside the JSON.

Required structure:
{
  "clips": [
    {
      "title": "Short engaging title",
      "startTime": 35.2,
      "endTime": 78.5,
      "duration": 43.3,
      "hook": "Opening line or hook",
      "description": "What this clip is about",
      "reason": "Why this moment is engaging",
      "score": 9,
      "platforms": ["Instagram Reels", "YouTube Shorts"]
    }
  ]
}

Video duration: ${videoDuration} seconds.

Transcript:
${JSON.stringify(segments)}
`;

  try {
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      temperature: 0.2,
      max_completion_tokens: 6000,
      messages: [
        {
          role: "system",
          content:
            "You are a professional video editor. Return only valid JSON. Never include Markdown or additional commentary.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

   const choice = completion.choices[0];
let result = choice?.message?.content;

console.log("AI finish reason:", choice?.finish_reason);
console.log("AI response length:", result?.length);

if (!result) {
  throw new Error("AI returned an empty clip analysis.");
}

if (choice?.finish_reason === "length") {
  throw new Error(
    "AI response was truncated. Increase max_completion_tokens or reduce the prompt size."
  );
}

    // Remove Markdown code fences if the model adds them.
    result = result
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const parsed = JSON.parse(result);

    if (!parsed || !Array.isArray(parsed.clips)) {
      throw new Error("AI response does not contain a valid clips array.");
    }

    const validClips = parsed.clips.filter((clip) => {
      const start = Number(clip.startTime);
      const end = Number(clip.endTime);
      const duration = Number(clip.duration);

      return (
        clip.title &&
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        end > start &&
        start >= 0 &&
        end <= videoDuration &&
        Number.isFinite(duration) &&
        Array.isArray(clip.platforms)
      );
    });

    if (validClips.length === 0) {
      throw new Error("AI did not return any valid clips.");
    }

    return validClips.map((clip) => ({
      ...clip,
      startTime: Number(clip.startTime),
      endTime: Number(clip.endTime),
      duration: Number(clip.endTime) - Number(clip.startTime),
      score: Math.min(10, Math.max(1, Number(clip.score) || 5)),
    }));
  } catch (error) {
    console.error("AI clip analysis error:", {
      status: error.status,
      message: error.message,
      details: error.error || error.response?.data || null,
    });

    throw new Error(
      error.status === 400
        ? `AI clip analysis request was rejected: ${error.message}`
        : error.message || "AI clip analysis failed."
    );
  }
}

module.exports = { analyzeClips };
