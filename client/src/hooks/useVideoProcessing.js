
import { useState } from "react";
import {
  analyzeVideo,
  extractAudio,
  transcribeVideo,
  analyzeClips,
  generateClips,
  formatVertical,
  addSubtitles,
} from "../services/videoService";

const processingSteps = [
  { key: "analyze", label: "Analyzing video" },
  { key: "audio", label: "Extracting audio" },
  { key: "transcribe", label: "Generating transcript" },
  { key: "detect", label: "Finding engaging moments" },
  { key: "clips", label: "Generating clips" },
  { key: "vertical", label: "Creating vertical videos" },
  { key: "subtitles", label: "Adding subtitles" },
];

export default function useVideoProcessing() {
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [results, setResults] = useState({});

  const startProcessing = async (filename) => {
    if (!filename || processing) return;

    setProcessing(true);
    setError("");
    setResults({});
    setProgress(0);

    const actions = [
      analyzeVideo,
      extractAudio,
      transcribeVideo,
      analyzeClips,
      generateClips,
      formatVertical,
      addSubtitles,
    ];

    const output = {};

    try {
      for (let i = 0; i < actions.length; i++) {
        setCurrentStep(processingSteps[i].label);

        const result = await actions[i](filename);

        output[processingSteps[i].key] = result;
        setResults({ ...output });
        setProgress(Math.round(((i + 1) / actions.length) * 100));
      }

      setCurrentStep("Processing completed!");
    } catch (err) {
      console.error("Video processing error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Video processing failed."
      );

      setCurrentStep("Processing failed");
    } finally {
      setProcessing(false);
    }
  };

  return {
    processing,
    currentStep,
    progress,
    error,
    results,
    processingSteps,
    startProcessing,
  };
}
