
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  UploadCloud,
  WandSparkles,
  Video,
} from "lucide-react";

import {
  uploadVideo,
  getVideoAssets,
} from "../services/videoService";

import useVideoProcessing from "../hooks/useVideoProcessing";
import GeneratedClips from "../components/clips/GeneratedClips";

const VIDEO_STORAGE_KEY = "creativeStudioVideo";
const CLIPS_STORAGE_KEY = "creativeStudioClips";
const COMPLETED_STORAGE_KEY = "creativeStudioCompleted";
const CLIPS_VIDEO_KEY = "creativeStudioClipsVideo";

// Safely read session storage
const readStorage = (key, fallback = null) => {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Storage read error (${key}):`, error);
    return fallback;
  }
};

export default function VideoStudio() {
  const {
    processing,
    currentStep,
    progress,
    error,
    startProcessing,
  } = useVideoProcessing();

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const [uploadedVideo, setUploadedVideo] = useState(() =>
    readStorage(VIDEO_STORAGE_KEY)
  );

  const [generatedClips, setGeneratedClips] = useState(() =>
    readStorage(CLIPS_STORAGE_KEY, [])
  );

  const [assetsLoading, setAssetsLoading] = useState(false);
  const [assetsError, setAssetsError] = useState("");

  // Tracks whether processing was started during this mount.
  const [processingStarted, setProcessingStarted] = useState(false);

  const fileInput = useRef(null);

  // Fetch generated assets or restore cached clips
  useEffect(() => {
    if (!uploadedVideo?.filename) return;

    let isActive = true;

    const fetchAssets = async () => {
      try {
        const savedVideo = sessionStorage.getItem(CLIPS_VIDEO_KEY);
        const savedClips = readStorage(CLIPS_STORAGE_KEY, []);

        // Restore clips belonging to this video
        if (
          savedVideo === uploadedVideo.filename &&
          Array.isArray(savedClips) &&
          savedClips.length > 0
        ) {
          setGeneratedClips(savedClips);
          return;
        }

        // Fetch only if this video's processing is complete
        const completedVideo = sessionStorage.getItem(
          COMPLETED_STORAGE_KEY
        );

        if (completedVideo !== uploadedVideo.filename) return;

        setAssetsLoading(true);
        setAssetsError("");

        const response = await getVideoAssets(uploadedVideo.filename);

        if (!isActive) return;

        if (!response.success) {
          throw new Error("Unable to retrieve generated assets.");
        }

        const clips = response.clips || [];

        setGeneratedClips(clips);

        sessionStorage.setItem(
          CLIPS_STORAGE_KEY,
          JSON.stringify(clips)
        );

        sessionStorage.setItem(
          CLIPS_VIDEO_KEY,
          uploadedVideo.filename
        );

      } catch (err) {
        if (!isActive) return;

        console.error("Asset loading error:", err);

        setAssetsError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load generated clips."
        );
      } finally {
        if (isActive) {
          setAssetsLoading(false);
        }
      }
    };

    fetchAssets();

    return () => {
      isActive = false;
    };
  }, [uploadedVideo?.filename]);

  // Save completion against the current video
  useEffect(() => {
    if (
      processingStarted &&
      !processing &&
      progress === 100 &&
      !error &&
      uploadedVideo?.filename
    ) {
      sessionStorage.setItem(
        COMPLETED_STORAGE_KEY,
        uploadedVideo.filename
      );

      // Trigger asset retrieval after processing completes
      const fetchCompletedAssets = async () => {
        try {
          setAssetsLoading(true);
          setAssetsError("");

          const response = await getVideoAssets(
            uploadedVideo.filename
          );

          if (!response.success) {
            throw new Error("Unable to retrieve generated assets.");
          }

          const clips = response.clips || [];

          setGeneratedClips(clips);

          sessionStorage.setItem(
            CLIPS_STORAGE_KEY,
            JSON.stringify(clips)
          );

          sessionStorage.setItem(
            CLIPS_VIDEO_KEY,
            uploadedVideo.filename
          );
        } catch (err) {
          console.error("Asset loading error:", err);

          setAssetsError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load generated clips."
          );
        } finally {
          setAssetsLoading(false);
        }
      };

      fetchCompletedAssets();
    }
  }, [
    processingStarted,
    processing,
    progress,
    error,
    uploadedVideo?.filename,
  ]);

  // Select video
  const handleFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file.");
      return;
    }

    setSelectedFile(file);
    setUploadMessage("");
  };

  // Upload video
  const handleUpload = async () => {
    if (!selectedFile || uploading || processing) return;

    const formData = new FormData();
    formData.append("video", selectedFile);

    try {
      setUploading(true);
      setUploadMessage("Uploading video...");

      // Clear previous project data
      setGeneratedClips([]);
      setAssetsError("");
      setAssetsLoading(false);
      setUploadedVideo(null);
      setProcessingStarted(false);

      sessionStorage.removeItem(VIDEO_STORAGE_KEY);
      sessionStorage.removeItem(CLIPS_STORAGE_KEY);
      sessionStorage.removeItem(COMPLETED_STORAGE_KEY);
      sessionStorage.removeItem(CLIPS_VIDEO_KEY);

      const response = await uploadVideo(formData);

      if (!response.success || !response.video?.filename) {
        throw new Error("Video upload response is invalid.");
      }

      setUploadedVideo(response.video);

      sessionStorage.setItem(
        VIDEO_STORAGE_KEY,
        JSON.stringify(response.video)
      );

      setUploadMessage(
        response.message || "Video uploaded successfully!"
      );

      setSelectedFile(null);

      if (fileInput.current) {
        fileInput.current.value = "";
      }
    } catch (err) {
      console.error("Upload error:", err);

      setUploadMessage(
        err.response?.data?.message ||
          err.message ||
          "Video upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  // Start AI processing
  const handleStartProcessing = () => {
    if (!uploadedVideo?.filename || processing) return;

    setProcessingStarted(true);
    setAssetsError("");
    setGeneratedClips([]);

    sessionStorage.removeItem(COMPLETED_STORAGE_KEY);
    sessionStorage.removeItem(CLIPS_STORAGE_KEY);
    sessionStorage.removeItem(CLIPS_VIDEO_KEY);

    startProcessing(uploadedVideo.filename);
  };

  return (
    <div className="space-y-9">

      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Video size={16} />
          Workspace / Video Studio
        </div>

        <h1 className="mt-3 text-3xl font-bold text-white">
          Video Studio
        </h1>

        <p className="mt-2 text-gray-400">
          Upload videos, discover engaging moments and generate
          ready-to-use creative content.
        </p>
      </div>

      {/* Upload Section */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#252052] via-[#171735] to-[#111827] p-7 md:p-10">

        <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[100px]" />

        <div className="relative z-10 max-w-2xl">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-300">
            <Sparkles size={14} />
            AI VIDEO PROCESSING
          </div>

          <h2 className="text-3xl font-bold md:text-4xl">
            Turn videos into
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              creative content.
            </span>
          </h2>

          <p className="mt-4 max-w-lg leading-relaxed text-gray-400">
            Upload any video. AI will analyze the content,
            identify engaging moments, create short clips,
            format vertical videos and generate subtitles.
          </p>

          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading || processing}
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold shadow-lg shadow-violet-900/30 transition hover:bg-violet-500 disabled:opacity-50"
          >
            <UploadCloud size={19} />
            Upload your video
          </button>

          <input
            ref={fileInput}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          <p className="mt-3 text-xs text-gray-500">
            MP4, MOV and other supported video formats
          </p>

          {selectedFile && (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-violet-200">
                Selected: {selectedFile.name}
              </p>

              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || processing}
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Start Upload"}
              </button>
            </div>
          )}

          {uploadMessage && (
            <p className="mt-3 text-sm text-violet-200">
              {uploadMessage}
            </p>
          )}

          {uploadedVideo && (
            <button
              type="button"
              onClick={handleStartProcessing}
              disabled={processing}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold transition hover:bg-purple-700 disabled:opacity-50"
            >
              <WandSparkles size={18} />
              {processing ? "Processing..." : "Start AI Processing"}
            </button>
          )}

          {(processing || progress > 0 || error) && (
            <div className="mt-6 max-w-xl">
              <div className="mb-2 flex justify-between text-sm text-gray-300">
                <span>{currentStep}</span>
                <span>{progress}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-700">
                <div
                  className="h-full rounded-full bg-purple-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="mt-3 text-sm text-red-400">{error}</p>
          )}

          {!processing && progress === 100 && !error && (
            <p className="mt-3 text-sm text-green-400">
              AI processing completed successfully!
            </p>
          )}
        </div>
      </section>

      {/* Generated Clips */}
      {assetsLoading && (
        <p className="text-sm text-violet-300">
          Loading your generated clips...
        </p>
      )}

      {assetsError && (
        <p className="text-sm text-red-400">{assetsError}</p>
      )}

      {generatedClips.length > 0 && (
        <GeneratedClips clips={generatedClips} />
      )}
    </div>
  );
}
