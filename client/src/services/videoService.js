
import api from "./api";

// Upload original video
export const uploadVideo = async (formData) => {
  const { data } = await api.post("/upload", formData);
  return data;
};

// Analyze video metadata
export const analyzeVideo = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/analyze`
  );
  return data;
};

// Extract audio
export const extractAudio = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/extract-audio`
  );
  return data;
};

// Transcribe video
export const transcribeVideo = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/transcribe`
  );
  return data;
};

// Detect engaging clips
export const analyzeClips = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/analyze-clips`
  );
  return data;
};

// Generate MP4 clips
export const generateClips = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/generate-clips`
  );
  return data;
};

// Convert clips to vertical format
export const formatVertical = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/format-vertical`
  );
  return data;
};

// Add highlighted subtitles
export const addSubtitles = async (filename) => {
  const { data } = await api.post(
    `/videos/${encodeURIComponent(filename)}/add-subtitles`
  );
  return data;
};

// Fetch all generated assets for a video
export const getVideoAssets = async (filename) => {
  const { data } = await api.get(
    `/videos/${encodeURIComponent(filename)}/assets`
  );

  return data;
};